import { NextResponse } from "next/server";

const DOCS_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>LinkedIn Studio API Docs</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; margin: 0; background: #f8fafc; color: #0f172a; }
      header { background: #0f172a; color: #fff; padding: 20px 32px; display: flex; justify-content: space-between; align-items: center; }
      main { max-width: 960px; margin: 28px auto; padding: 0 20px; }
      .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 18px; margin-bottom: 12px; display: flex; align-items: center; gap: 14px; }
      .method { font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 6px; min-width: 68px; text-align: center; text-transform: uppercase; }
      .get { background: #dbeafe; color: #1d4ed8; }
      .post { background: #dcfce7; color: #15803d; }
      .put, .patch { background: #fef3c7; color: #b45309; }
      .delete { background: #ffe4e6; color: #be123c; }
      .path { font-family: ui-monospace, monospace; font-weight: 600; font-size: 14px; }
      .desc { color: #475569; font-size: 13px; margin-left: auto; }
      a { color: #93c5fd; text-decoration: none; font-size: 13px; }
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1 style="margin:0;font-size:18px;">LinkedIn Content Studio — REST API</h1>
        <p style="margin:4px 0 0;font-size:12px;color:#94a3b8;">Goal 2 • OpenAPI 3.0 Reference</p>
      </div>
      <a href="/api/openapi.json">Download openapi.json</a>
    </header>
    <main id="routes">Loading endpoints...</main>
    <script>
      fetch('/api/openapi.json').then(r => r.json()).then(spec => {
        const container = document.getElementById('routes');
        container.innerHTML = '';
        Object.entries(spec.paths).forEach(([path, methods]) => {
          Object.entries(methods).forEach(([method, info]) => {
            const el = document.createElement('div');
            el.className = 'card';
            el.innerHTML = '<span class="method ' + method + '">' + method + '</span>' +
              '<span class="path">' + path + '</span>' +
              '<span class="desc">' + (info.summary || '') + '</span>';
            container.appendChild(el);
          });
        });
      });
    </script>
  </body>
</html>`;

export async function GET() {
  return new NextResponse(DOCS_HTML, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
