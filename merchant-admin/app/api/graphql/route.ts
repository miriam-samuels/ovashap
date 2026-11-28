const API_URL = process.env.GRAPHQL_API_URL;

export async function POST(request: Request) {
  if (!API_URL) {
    return Response.json(
      { errors: [{ message: "GRAPHQL_API_URL is not set. Copy .env.example to .env.local." }] },
      { status: 500 },
    );
  }

  const authorization = request.headers.get("authorization");
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(authorization ? { Authorization: authorization } : {}),
    },
    body: await request.text(),
    cache: "no-store",
  });

  return new Response(response.body, {
    status: response.status,
    headers: { "Content-Type": response.headers.get("content-type") ?? "application/json" },
  });
}
