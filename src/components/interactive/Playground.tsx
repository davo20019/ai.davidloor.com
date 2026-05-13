import { useState } from "react";

const PRESETS = [
  "Write a one-sentence bedtime story about a brave squirrel.",
  "Explain what gravity is to a 10-year-old in two sentences.",
  "Give me three silly names for a pet dragon.",
];

export default function Playground() {
  const [prompt, setPrompt] = useState(PRESETS[0]);
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    setErr(null);
    setResponse("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, temperature: 0.7 }),
      });
      if (!res.ok || !res.body) throw new Error(`Request failed (${res.status})`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setResponse(acc);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-5 md:p-7 my-6">
      <label className="block font-bold mb-2">Ask the AI anything</label>
      <textarea
        rows={3}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        className="w-full rounded-2xl border-2 border-brand-200 focus:border-brand-500 focus:outline-none p-3 text-lg"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p}
            onClick={() => setPrompt(p)}
            className="text-sm font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-full px-3 py-1"
          >
            {p.slice(0, 40)}…
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button onClick={run} disabled={loading || !prompt.trim()} className="btn">
          {loading ? "Thinking…" : "Ask the AI"}
        </button>
        {err && <span className="text-coral-500 text-sm">{err}</span>}
      </div>

      {(response || loading) && (
        <div className="mt-5 rounded-2xl bg-brand-50 border-2 border-brand-200 p-4">
          <div className="text-xs font-bold uppercase tracking-wide text-brand-700 mb-1">AI says</div>
          <div className="whitespace-pre-wrap text-lg leading-relaxed">{response || "…"}</div>
        </div>
      )}
    </div>
  );
}
