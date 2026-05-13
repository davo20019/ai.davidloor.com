import type { APIRoute } from "astro";

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  const env = (locals as any).runtime?.env as Env | undefined;
  if (!env?.AI) return new Response("AI binding unavailable", { status: 500 });

  let body: { prompt?: string };
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  const prompt = (body.prompt || "").toString().slice(0, 500);
  if (!prompt.trim()) return new Response("Empty prompt", { status: 400 });

  const result = (await env.AI.run(
    "@cf/black-forest-labs/flux-1-schnell",
    { prompt, steps: 4 } as any
  )) as { image: string };

  return new Response(JSON.stringify({ image: result.image }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
};
