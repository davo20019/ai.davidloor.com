import { useState } from "react";

const DEFAULTS = ["dog", "cat", "car", "truck", "apple", "banana", "happy", "sad"];

function pcaProject(vectors: number[][]): { x: number; y: number }[] {
  if (vectors.length === 0) return [];
  const dim = vectors[0].length;
  const mean = new Array(dim).fill(0);
  for (const v of vectors) for (let i = 0; i < dim; i++) mean[i] += v[i] / vectors.length;
  const centered = vectors.map((v) => v.map((x, i) => x - mean[i]));

  function powerIter(skip: number[][] = []): number[] {
    let v = new Array(dim).fill(0).map(() => Math.random() - 0.5);
    for (let iter = 0; iter < 40; iter++) {
      const next = new Array(dim).fill(0);
      for (const c of centered) {
        let dot = 0;
        for (let i = 0; i < dim; i++) dot += c[i] * v[i];
        for (let i = 0; i < dim; i++) next[i] += c[i] * dot;
      }
      for (const s of skip) {
        let dot = 0;
        for (let i = 0; i < dim; i++) dot += next[i] * s[i];
        for (let i = 0; i < dim; i++) next[i] -= dot * s[i];
      }
      const norm = Math.hypot(...next) || 1;
      v = next.map((x) => x / norm);
    }
    return v;
  }

  const pc1 = powerIter();
  const pc2 = powerIter([pc1]);
  return centered.map((c) => ({
    x: c.reduce((s, x, i) => s + x * pc1[i], 0),
    y: c.reduce((s, x, i) => s + x * pc2[i], 0),
  }));
}

const PALETTE = ["#3a73f5", "#ff6a4d", "#2bb583", "#f5a623", "#5a92ff", "#ff8a73", "#4fd1a0", "#ffc233"];

export default function EmbeddingMap() {
  const [texts, setTexts] = useState<string[]>(DEFAULTS);
  const [input, setInput] = useState("");
  const [points, setPoints] = useState<{ x: number; y: number; label: string }[]>([]);
  const [loading, setLoading] = useState(false);

  function add() {
    const v = input.trim();
    if (!v) return;
    setTexts((t) => [...t, v]);
    setInput("");
  }

  async function run() {
    setLoading(true);
    try {
      const res = await fetch("/api/embed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts }),
      });
      const data = (await res.json()) as { vectors: number[][] };
      const proj = pcaProject(data.vectors);
      const xs = proj.map((p) => p.x);
      const ys = proj.map((p) => p.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      const norm = proj.map((p, i) => ({
        label: texts[i],
        x: ((p.x - minX) / (maxX - minX || 1)) * 360 + 20,
        y: ((p.y - minY) / (maxY - minY || 1)) * 260 + 20,
      }));
      setPoints(norm);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-5 md:p-7 my-6">
      <div className="font-bold">Map of meaning</div>
      <p className="text-ink/70 text-base">Add words. We turn each into 768 numbers, then squash to 2D. Similar meanings sit close.</p>

      <div className="flex flex-wrap gap-2 mt-3">
        {texts.map((t, i) => (
          <span key={i} className="chip bg-brand-100 text-brand-800">
            {t}
            <button className="ml-1 opacity-50 hover:opacity-100" onClick={() => setTexts((arr) => arr.filter((_, j) => j !== i))}>×</button>
          </span>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder="add a word…"
          className="flex-1 rounded-2xl border-2 border-brand-200 p-2 focus:border-brand-500 focus:outline-none"
        />
        <button onClick={add} className="btn-ghost btn">Add</button>
        <button onClick={run} disabled={loading || texts.length < 2} className="btn">
          {loading ? "Mapping…" : "Map it"}
        </button>
      </div>

      {points.length > 0 && (
        <svg viewBox="0 0 400 300" className="w-full mt-5 rounded-2xl bg-brand-50 border-2 border-brand-200">
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="7" fill={PALETTE[i % PALETTE.length]} />
              <text x={p.x + 10} y={p.y + 4} fontSize="13" fontWeight="700" fill="#14213d">{p.label}</text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
