import { useEffect, useMemo, useState } from "react";

type Source = { id: string; icon: string; name: string; text: string };

const SOURCES: Source[] = [
  {
    id: "dino",
    icon: "🦕",
    name: "Children's dinosaur book",
    text: "Long ago, giant lizards called dinosaurs walked the Earth. Some were as tall as houses, and some had feathers like birds. The T-Rex was a fierce hunter, but the Brachiosaurus only ate leaves.",
  },
  {
    id: "coaster",
    icon: "🎢",
    name: "Roller coaster review",
    text: "The Velocicoaster launches you from 0 to 70 mph in just two seconds. Riders experience four inversions, including a top hat and a Norwegian loop. It is the most intense roller coaster in the park.",
  },
  {
    id: "cookies",
    icon: "🍪",
    name: "Cookie recipe",
    text: "Cream butter and sugar together until fluffy. Add eggs and vanilla. Mix in flour, baking soda, and salt. Fold in chocolate chips. Bake at 375 degrees for ten minutes.",
  },
  {
    id: "wiki",
    icon: "📚",
    name: "Encyclopedia article",
    text: "An encyclopedia is a reference work containing information on many subjects. Modern encyclopedias are organized alphabetically and span topics from science and history to art and culture.",
  },
  {
    id: "chess",
    icon: "♟️",
    name: "Chess news article",
    text: "Gukesh Dommaraju defended his world chess championship title in a fourteen-game match against Magnus Carlsen. The match ended in a tiebreaker after the classical games were drawn.",
  },
];

function cosine(a: number[], b: number[]) {
  let dot = 0,
    na = 0,
    nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

function bandLabel(sim: number) {
  if (sim >= 0.85) return { word: "almost identical", color: "text-mint-500" };
  if (sim >= 0.65) return { word: "pretty similar", color: "text-mint-500" };
  if (sim >= 0.45) return { word: "loosely related", color: "text-brand-700" };
  if (sim >= 0.25) return { word: "barely related", color: "text-coral-500" };
  return { word: "unrelated", color: "text-coral-500" };
}

function VectorChips({ vec }: { vec: number[] | null }) {
  if (!vec) {
    return <div className="text-sm text-ink/40 italic">loading numbers…</div>;
  }
  const shown = vec.slice(0, 6);
  const last = vec[vec.length - 1];
  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {shown.map((v, i) => (
        <span key={i} className="chip bg-brand-100 text-brand-900 font-mono">
          {v >= 0 ? " " : ""}
          {v.toFixed(2)}
        </span>
      ))}
      <span className="text-ink/40">…</span>
      <span className="chip bg-brand-100 text-brand-900 font-mono">
        {last >= 0 ? " " : ""}
        {last.toFixed(2)}
      </span>
    </div>
  );
}

function SourcePicker({
  label,
  selected,
  onSelect,
}: {
  label: string;
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <div className="text-xs font-bold uppercase tracking-wider text-ink/55 mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {SOURCES.map((s) => {
          const active = s.id === selected;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              title={s.name}
              className={`grid place-items-center w-12 h-12 rounded-xl border-2 text-2xl transition ${
                active
                  ? "border-brand-500 bg-brand-50"
                  : "border-black/10 bg-white hover:border-brand-300"
              }`}
              aria-pressed={active}
              aria-label={s.name}
            >
              {s.icon}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function CosineSimilarityLab() {
  const [vectors, setVectors] = useState<Record<string, number[]>>({});
  const [aId, setAId] = useState("dino");
  const [bId, setBId] = useState("coaster");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/embed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texts: SOURCES.map((s) => s.text) }),
        });
        if (!res.ok) throw new Error(`request failed (${res.status})`);
        const data = (await res.json()) as { vectors: number[][] };
        if (cancelled) return;
        const map: Record<string, number[]> = {};
        SOURCES.forEach((s, i) => (map[s.id] = data.vectors[i]));
        setVectors(map);
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : "Could not load embeddings.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const a = SOURCES.find((s) => s.id === aId)!;
  const b = SOURCES.find((s) => s.id === bId)!;
  const va = vectors[aId] ?? null;
  const vb = vectors[bId] ?? null;
  const sim = useMemo(() => (va && vb ? cosine(va, vb) : null), [va, vb]);
  const band = sim !== null ? bandLabel(sim) : null;

  // Normalize sim from [-1, 1] to [0, 1] for the bar position.
  const pct = sim !== null ? ((sim + 1) / 2) * 100 : 50;

  return (
    <div className="card p-5 md:p-7 my-6">
      <div className="font-bold">Try it yourself</div>
      <p className="text-ink/70 text-base mt-1">Pick two sources. See how close their meanings really are.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
        <div className="rounded-2xl border-2 border-black/10 bg-white p-4">
          <SourcePicker label="Source A" selected={aId} onSelect={setAId} />
          <div className="mt-4 text-lg font-bold flex items-center gap-2">
            <span aria-hidden="true">{a.icon}</span>
            <span>{a.name}</span>
          </div>
          <p className="text-sm text-ink/65 mt-1 line-clamp-3">{a.text}</p>
          <div className="mt-3">
            <VectorChips vec={va} />
          </div>
        </div>

        <div className="rounded-2xl border-2 border-black/10 bg-white p-4">
          <SourcePicker label="Source B" selected={bId} onSelect={setBId} />
          <div className="mt-4 text-lg font-bold flex items-center gap-2">
            <span aria-hidden="true">{b.icon}</span>
            <span>{b.name}</span>
          </div>
          <p className="text-sm text-ink/65 mt-1 line-clamp-3">{b.text}</p>
          <div className="mt-3">
            <VectorChips vec={vb} />
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-brand-50 border-2 border-brand-200 p-5">
        <div className="flex items-baseline justify-between">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-700">Cosine similarity</div>
          <div className="font-display text-4xl font-extrabold tabular-nums text-brand-700">
            {sim === null ? "…" : sim.toFixed(4)}
          </div>
        </div>

        <div className="relative mt-3 h-2 rounded-full bg-white border border-brand-200">
          <div
            className="absolute -top-1.5 w-5 h-5 rounded-full bg-brand-600 border-2 border-white shadow"
            style={{ left: `calc(${pct}% - 0.625rem)` }}
            aria-hidden="true"
          />
        </div>
        <div className="flex justify-between text-xs font-bold text-ink/60 mt-2">
          <span><span className="tabular-nums">−1</span> opposite</span>
          <span><span className="tabular-nums">0</span> unrelated</span>
          <span><span className="tabular-nums">+1</span> identical</span>
        </div>
        {band && (
          <p className="mt-3 text-sm">
            These two are <span className={`font-extrabold ${band.color}`}>{band.word}</span>.
          </p>
        )}
        {err && <p className="text-coral-500 text-sm mt-2">{err}</p>}
        {loading && !err && <p className="text-ink/50 text-sm mt-2">computing embeddings…</p>}
      </div>

      <p className="text-sm text-ink/60 mt-4">
        Tip: compare the dinosaur book with itself, then with the cookie recipe. The same text gives <strong>1.0000</strong>. Two unrelated topics drop way down.
      </p>
    </div>
  );
}
