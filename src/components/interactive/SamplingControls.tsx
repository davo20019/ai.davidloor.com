import { useMemo, useState } from "react";

const CANDIDATES = [
  { word: "mat", p: 0.32 },
  { word: "floor", p: 0.16 },
  { word: "couch", p: 0.12 },
  { word: "rug", p: 0.09 },
  { word: "chair", p: 0.07 },
  { word: "bed", p: 0.06 },
  { word: "table", p: 0.05 },
  { word: "lap", p: 0.04 },
  { word: "sofa", p: 0.03 },
  { word: "windowsill", p: 0.025 },
  { word: "fence", p: 0.015 },
  { word: "moon", p: 0.005 },
];

const MAX_P = CANDIDATES[0].p;

function eligibleByK(k: number) {
  return new Set(CANDIDATES.slice(0, k).map((c) => c.word));
}

function eligibleByP(p: number) {
  const out = new Set<string>();
  let acc = 0;
  for (const c of CANDIDATES) {
    out.add(c.word);
    acc += c.p;
    if (acc >= p) break;
  }
  return out;
}

function CandidateRow({
  word,
  p,
  eligible,
  accent,
}: {
  word: string;
  p: number;
  eligible: boolean;
  accent: string;
}) {
  const widthPct = (p / MAX_P) * 100;
  return (
    <div className={`flex items-center gap-3 transition ${eligible ? "" : "opacity-30"}`}>
      <span className={`shrink-0 w-24 text-right font-mono text-sm ${eligible ? "text-ink" : "text-ink/60"}`}>
        {word}
      </span>
      <div className="flex-1 h-3 rounded-full bg-ink/5 overflow-hidden">
        <div
          className={`h-full rounded-full ${eligible ? accent : "bg-ink/20"}`}
          style={{ width: `${widthPct}%` }}
        />
      </div>
      <span className="shrink-0 w-14 text-right text-xs tabular-nums font-bold text-ink/65">
        {(p * 100).toFixed(1)}%
      </span>
    </div>
  );
}

export default function SamplingControls() {
  const [k, setK] = useState(6);
  const [p, setP] = useState(0.75);

  const eligK = useMemo(() => eligibleByK(k), [k]);
  const eligP = useMemo(() => eligibleByP(p), [p]);

  return (
    <div className="card p-5 md:p-7 my-6">
      <div className="text-xs font-bold uppercase tracking-wider text-ink/55">Prompt</div>
      <p className="mt-1 text-lg italic">"The cat sat on the ___"</p>
      <p className="text-sm text-ink/60 mt-2">
        Below are the 12 words the model thinks are most likely to come next, with their probabilities. See how each dial decides which words are still allowed before the dice roll.
      </p>

      <section className="mt-6 rounded-2xl bg-brand-50 border-2 border-brand-200 p-5">
        <div className="flex items-baseline justify-between">
          <label htmlFor="topk" className="text-sm font-bold">
            top-k = <span className="tabular-nums text-brand-700">{k}</span>
          </label>
          <span className="text-xs text-ink/60">only the top {k} candidate{k === 1 ? "" : "s"} can be chosen</span>
        </div>
        <input
          id="topk"
          type="range"
          min={1}
          max={CANDIDATES.length}
          step={1}
          value={k}
          onChange={(e) => setK(parseInt(e.target.value))}
          className="w-full accent-brand-600 mt-2"
        />
        <div className="mt-4 space-y-2">
          {CANDIDATES.map((c) => (
            <CandidateRow key={c.word} word={c.word} p={c.p} eligible={eligK.has(c.word)} accent="bg-brand-500" />
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-2xl bg-mint-300/20 border-2 border-mint-300 p-5">
        <div className="flex items-baseline justify-between">
          <label htmlFor="topp" className="text-sm font-bold">
            top-p = <span className="tabular-nums text-mint-500">{p.toFixed(2)}</span>
          </label>
          <span className="text-xs text-ink/60">keep candidates until they together cover {(p * 100).toFixed(0)}% of the chance</span>
        </div>
        <input
          id="topp"
          type="range"
          min={0.1}
          max={1}
          step={0.01}
          value={p}
          onChange={(e) => setP(parseFloat(e.target.value))}
          className="w-full accent-mint-500 mt-2"
        />
        <div className="mt-4 space-y-2">
          {CANDIDATES.map((c) => (
            <CandidateRow key={c.word} word={c.word} p={c.p} eligible={eligP.has(c.word)} accent="bg-mint-500" />
          ))}
        </div>
      </section>

      <p className="text-sm text-ink/60 mt-5">
        Try this: pull <strong>top-k</strong> all the way down to 1 (always picks "mat", never surprises you). Now pull <strong>top-p</strong> to 0.30, only the few most likely words survive. Crank both up and the long tail comes back, including weird picks like "moon."
      </p>
    </div>
  );
}
