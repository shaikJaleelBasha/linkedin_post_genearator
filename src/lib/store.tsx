"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type {
  ActivityEvent,
  AiPromptUsageRecord,
  BrandSettings,
  ContentBrief,
  ContentTemplate,
  EditorPromptMode,
  GeneratedPost,
} from "@/types/content";
import {
  INITIAL_ACTIVITY,
  INITIAL_BRIEFS,
  INITIAL_POSTS,
  INITIAL_SETTINGS,
  INITIAL_TEMPLATES,
} from "@/lib/mock-data";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
}

interface AppStoreValue {
  user: AuthUser | null;
  authChecked: boolean;
  loadingData: boolean;
  apiError: string | null;
  templates: ContentTemplate[];
  briefs: ContentBrief[];
  posts: GeneratedPost[];
  activity: ActivityEvent[];
  settings: BrandSettings;
  activePostId: string;
  setActivePostId: (id: string) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAll: () => Promise<void>;
  createBriefAndMockPosts: (
    input: Omit<ContentBrief, "id" | "createdAt">
  ) => Promise<GeneratedPost[]>;
  updatePost: (id: string, patch: Partial<GeneratedPost>) => void;
  regeneratePostMock: (
    id: string,
    mode: EditorPromptMode,
    options?: { modelOverride?: string; prompt?: string }
  ) => Promise<AiPromptUsageRecord>;
  approvePost: (id: string) => Promise<void>;
  rejectPost: (id: string) => Promise<void>;
  schedulePost: (id: string, scheduledAt: string) => Promise<void>;
  saveTemplate: (
    tpl: Omit<ContentTemplate, "id" | "updatedAt" | "isSystem"> & {
      id?: string;
    }
  ) => Promise<ContentTemplate>;
  duplicateTemplate: (id: string) => Promise<ContentTemplate | null>;
  updateSettings: (patch: Partial<BrandSettings>) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [templates, setTemplates] =
    useState<ContentTemplate[]>(INITIAL_TEMPLATES);
  const [briefs, setBriefs] = useState<ContentBrief[]>(INITIAL_BRIEFS);
  const [posts, setPosts] = useState<GeneratedPost[]>(INITIAL_POSTS);
  const [activity, setActivity] = useState<ActivityEvent[]>(INITIAL_ACTIVITY);
  const [settings, setSettings] = useState<BrandSettings>(INITIAL_SETTINGS);
  const [activePostId, setActivePostId] = useState<string>(
    INITIAL_POSTS[0].id
  );

  const patchTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const fetchWorkspaceData = useCallback(async () => {
    const [dash, tplRes, briefRes, settingsRes] = await Promise.all([
      apiJson<{
        posts: GeneratedPost[];
        activity: ActivityEvent[];
      }>("/api/dashboard"),
      apiJson<{ templates: ContentTemplate[] }>("/api/templates"),
      apiJson<{ briefs: ContentBrief[] }>("/api/briefs"),
      apiJson<{ settings: BrandSettings }>("/api/settings/brand"),
    ]);

    setPosts(dash.posts);
    setActivity(dash.activity);
    setTemplates(tplRes.templates);
    setBriefs(briefRes.briefs);
    setSettings(settingsRes.settings);
    setActivePostId((prev) =>
      dash.posts.some((p) => p.id === prev)
        ? prev
        : (dash.posts[0]?.id ?? "")
    );
  }, []);

  const refreshAll = useCallback(async () => {
    setLoadingData(true);
    setApiError(null);
    try {
      await fetchWorkspaceData();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoadingData(false);
    }
  }, [fetchWorkspaceData]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = (await res.json()) as { user: AuthUser };
          if (active) {
            setUser(data.user);
            await fetchWorkspaceData();
          }
        }
      } catch (err) {
        if (active) {
          setApiError(
            err instanceof Error ? err.message : "Failed to load workspace"
          );
        }
      } finally {
        if (active) setAuthChecked(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchWorkspaceData]);

  const login = async (email: string, password: string) => {
    const res = await apiJson<{ user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setUser(res.user);
    await refreshAll();
  };

  const register = async (
    email: string,
    password: string,
    fullName: string
  ) => {
    const res = await apiJson<{ user: AuthUser }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, fullName }),
    });
    setUser(res.user);
    await refreshAll();
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  const createBriefAndMockPosts: AppStoreValue["createBriefAndMockPosts"] =
    async (input) => {
      const res = await apiJson<{
        brief: ContentBrief;
        posts: GeneratedPost[];
      }>("/api/briefs", {
        method: "POST",
        body: JSON.stringify(input),
      });
      setBriefs((prev) => [res.brief, ...prev]);
      setPosts((prev) => [...res.posts, ...prev]);
      if (res.posts[0]) setActivePostId(res.posts[0].id);
      await refreshAll();
      return res.posts;
    };

  const updatePost: AppStoreValue["updatePost"] = (id, patch) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );

    if (patchTimers.current[id]) {
      clearTimeout(patchTimers.current[id]);
    }
    patchTimers.current[id] = setTimeout(() => {
      void apiJson<{ post: GeneratedPost }>(`/api/posts/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          hook: patch.hook,
          body: patch.body,
          cta: patch.cta,
          hashtags: patch.hashtags,
        }),
      }).catch((err) => {
        setApiError(err instanceof Error ? err.message : "Failed to save edit");
      });
    }, 450);
  };

  const regeneratePostMock: AppStoreValue["regeneratePostMock"] = async (
    id,
    mode,
    options
  ) => {
    const res = await apiJson<{
      post: GeneratedPost;
      aiUsage: AiPromptUsageRecord;
    }>(`/api/posts/${id}/regenerate`, {
      method: "POST",
      body: JSON.stringify({
        mode,
        modelOverride: options?.modelOverride || undefined,
        prompt: options?.prompt || undefined,
      }),
    });
    setPosts((prev) => prev.map((p) => (p.id === id ? res.post : p)));
    await refreshAll();
    return res.aiUsage;
  };

  const approvePost = async (id: string) => {
    const res = await apiJson<{ post: GeneratedPost }>(
      `/api/posts/${id}/approve`,
      { method: "POST" }
    );
    setPosts((prev) => prev.map((p) => (p.id === id ? res.post : p)));
    await refreshAll();
  };

  const rejectPost = async (id: string) => {
    const res = await apiJson<{ post: GeneratedPost }>(
      `/api/posts/${id}/reject`,
      { method: "POST" }
    );
    setPosts((prev) => prev.map((p) => (p.id === id ? res.post : p)));
    await refreshAll();
  };

  const schedulePost = async (id: string, scheduledAt: string) => {
    const res = await apiJson<{ post: GeneratedPost }>(
      `/api/posts/${id}/schedule`,
      {
        method: "POST",
        body: JSON.stringify({ scheduledAt }),
      }
    );
    setPosts((prev) => prev.map((p) => (p.id === id ? res.post : p)));
    await refreshAll();
  };

  const saveTemplate: AppStoreValue["saveTemplate"] = async (tpl) => {
    if (tpl.id) {
      const res = await apiJson<{ template: ContentTemplate }>(
        `/api/templates/${tpl.id}`,
        {
          method: "PUT",
          body: JSON.stringify(tpl),
        }
      );
      setTemplates((prev) =>
        prev.map((item) => (item.id === tpl.id ? res.template : item))
      );
      return res.template;
    }

    const res = await apiJson<{ template: ContentTemplate }>("/api/templates", {
      method: "POST",
      body: JSON.stringify(tpl),
    });
    setTemplates((prev) => [res.template, ...prev]);
    return res.template;
  };

  const duplicateTemplate: AppStoreValue["duplicateTemplate"] = async (id) => {
    const res = await apiJson<{ template: ContentTemplate }>(
      `/api/templates/${id}/duplicate`,
      { method: "POST" }
    );
    setTemplates((prev) => [res.template, ...prev]);
    return res.template;
  };

  const updateSettings: AppStoreValue["updateSettings"] = async (patch) => {
    const merged = { ...settings, ...patch };
    const res = await apiJson<{ settings: BrandSettings }>(
      "/api/settings/brand",
      {
        method: "PUT",
        body: JSON.stringify(merged),
      }
    );
    setSettings(res.settings);
  };

  const resetDemoData = async () => {
    await refreshAll();
  };

  return (
    <AppStoreContext.Provider
      value={{
        user,
        authChecked,
        loadingData,
        apiError,
        templates,
        briefs,
        posts,
        activity,
        settings,
        activePostId,
        setActivePostId,
        login,
        register,
        logout,
        refreshAll,
        createBriefAndMockPosts,
        updatePost,
        regeneratePostMock,
        approvePost,
        rejectPost,
        schedulePost,
        saveTemplate,
        duplicateTemplate,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error("useAppStore must be used inside AppStoreProvider");
  }
  return ctx;
}
