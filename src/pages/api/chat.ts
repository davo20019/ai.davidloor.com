import type { APIRoute } from "astro";

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  const env = (locals as any).runtime?.env as Env | undefined;
  if (!env?.AI) {
    return new Response("AI binding unavailable", { status: 500 });
  }

  let body: { prompt?: string; temperature?: number; max_tokens?: number };
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }
  const prompt = (body.prompt || "").toString().slice(0, 2000);
  if (!prompt.trim()) return new Response("Empty prompt", { status: 400 });
  const temperature = Math.max(0, Math.min(2, Number(body.temperature ?? 0.7)));
  const max_tokens = Math.max(8, Math.min(512, Number(body.max_tokens ?? 256)));

  const result = await env.AI.run(
    "@cf/meta/llama-3.1-8b-instruct",
    {
      messages: [
        {
          role: "system",
          content:
            "You are a friendly, encouraging tutor for kids learning about AI. Keep answers short, clear, and playful. Use simple words a 10-year-old would know.",
        },
        { role: "user", content: prompt },
      ],
      temperature,
      max_tokens,
      stream: true,
    } as any
  );

  if (result instanceof ReadableStream) {
    const reader = result.getReader();
    const stream = new ReadableStream({
      async pull(controller) {
        const { value, done } = await reader.read();
        if (done) return controller.close();
        const text = new TextDecoder().decode(value);
        // Workers AI streams Server-Sent Events; parse out "data: {json}" lines.
        for (const line of text.split("\n")) {
          const m = line.match(/^data:\s*(.*)$/);
          if (!m) continue;
          const payload = m[1].trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const obj = JSON.parse(payload);
            if (obj.response) controller.enqueue(new TextEncoder().encode(obj.response));
          } catch {
            // ignore parse errors on partial chunks
          }
        }
      },
    });
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }

  const text = (result as any)?.response ?? JSON.stringify(result);
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
