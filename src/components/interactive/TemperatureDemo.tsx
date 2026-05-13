import { useState } from "react";

const PROMPT = "Give me one creative name for a friendly robot. Reply with just the name.";

export default function TemperatureDemo() {
  const [temp, setTemp] = useState(0.7);
  const [runs, setRuns] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function one() {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: PROMPT, temperature: temp, max_tokens: 16 }),
    });
    if (!res.ok || !res.body) return "(error)";
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let acc = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      acc += decoder.decode(value, { stream: true });
    }
    return acc.trim();
  }

  async function run() {
    setLoading(true);
    setRuns([]);
    const results = await Promise.all([one(), one(), one()]);
    setRuns(results);
    setLoading(false);
  }

  const flavor =
    temp <= 0.3 ? "calm & predictable" : temp <= 0.8 ? "balanced" : temp <= 1.2 ? "playful" : "wild";

  return (
    <div className="card p-5 md:p-7 my-6">
      <div className="font-bold">Same question, three tries</div>
      <p className="text-ink/70 text-base mt-1 italic">“{PROMPT}”</p>

      <div className="mt-4">
        <label className="text-sm font-bold">Temperature: <span className="text-brand-700">{temp.toFixed(2)}</span> <span className="ml-2">{flavor}</span></label>
        <input
          type="range"
          min="0"
          max="1.5"
          step="0.05"
          value={temp}
          onChange={(e) => setTemp(parseFloat(e.target.value))}
          className="w-full accent-brand-500"
        />
        <div className="flex justify-between text-xs text-ink/60"><span>0 · boring same</span><span>1.5 · wild different</span></div>
      </div>

      <button onClick={run} disabled={loading} className="btn mt-4">
        {loading ? "Rolling the dice…" : "Run 3 times"}
      </button>

      {runs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-5">
          {runs.map((r, i) => (
            <div key={i} className="rounded-2xl bg-sun-300/40 border-2 border-sun-300 p-3">
              <div className="text-xs font-bold uppercase text-ink/60">Try #{i + 1}</div>
              <div className="text-lg font-bold mt-1">{r}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
