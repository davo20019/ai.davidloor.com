import type { APIRoute } from "astro";

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  const env = (locals as any).runtime?.env as Env | undefined;
  if (!env?.AI) return new Response("AI binding unavailable", { status: 500 });

  let body: { texts?: string[] };
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  const texts = (body.texts || []).map((t) => String(t).slice(0, 200)).filter((t) => t.trim()).slice(0, 25);
  if (texts.length < 2) return new Response("Need at least 2 texts", { status: 400 });

  const result = (await env.AI.run("@cf/baai/bge-base-en-v1.5", { text: texts } as any)) as {
    data: number[][];
  };

  return new Response(JSON.stringify({ vectors: result.data }), {
    headers: { "Content-Type": "application/json" },
  });
};
