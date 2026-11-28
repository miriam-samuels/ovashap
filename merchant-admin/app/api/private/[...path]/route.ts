const API_URL = process.env.GRAPHQL_API_URL;
const ALLOWED = new Set(["chat-files", "kyb-files"]);
const isAllowed = (folder: string) => ALLOWED.has(folder) || /^[a-z]+(-[a-z]+)*-(files|attachments)$/.test(folder);

async function forward(request: Request, path: string[], method: "GET" | "PUT") {
  if (!API_URL) {
    return Response.json({ error: "GRAPHQL_API_URL is not set. Copy .env.example to .env.local." }, { status: 500 });
  }
  if (!isAllowed(path[0]) || path.some((part) => part === ".." || part.includes("/"))) {
    return Response.json({ error: "Not found." }, { status: 404 });
  }

  const authorization = request.headers.get("authorization");
  const response = await fetch(`${new URL(API_URL).origin}/private/${path.map(encodeURIComponent).join("/")}`, {
    method,
    headers: {
      ...(method === "PUT" ? { "Content-Type": request.headers.get("content-type") ?? "application/octet-stream" } : {}),
      ...(authorization ? { Authorization: authorization } : {}),
    },
    body: method === "PUT" ? await request.arrayBuffer() : undefined,
    cache: "no-store",
    redirect: "error",
  });

  return new Response(response.body, {
    status: response.status,
    headers: { "Content-Type": response.headers.get("content-type") ?? "application/octet-stream" },
  });
}

export async function GET(request: Request, ctx: RouteContext<"/api/private/[...path]">) {
  return forward(request, (await ctx.params).path, "GET");
}

export async function PUT(request: Request, ctx: RouteContext<"/api/private/[...path]">) {
  return forward(request, (await ctx.params).path, "PUT");
}
