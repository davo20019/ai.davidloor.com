import { useMemo, useState } from "react";
import { encode, decode } from "gpt-tokenizer";

const PALETTE = [
  "bg-brand-200 text-brand-900",
  "bg-sun-300 text-ink",
  "bg-mint-300 text-ink",
  "bg-coral-400 text-white",
  "bg-brand-400 text-white",
  "bg-mint-400 text-white",
];

const SAMPLES = [
  "Hello! My name is Mia and I love space.",
  "Llamas are surprisingly fast runners.",
  "antidisestablishmentarianism",
];

export default function Tokenizer() {
  const [text, setText] = useState(SAMPLES[0]);

  const tokens = useMemo(() => {
    const ids = encode(text);
    return ids.map((id) => ({ id, text: decode([id]) }));
  }, [text]);

  return (
    <div className="card p-5 md:p-7 my-6">
      <label className="block font-bold mb-2">Type some words</label>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        className="w-full rounded-2xl border-2 border-brand-200 focus:border-brand-500 focus:outline-none p-3 text-lg"
      />
      <div className="mt-2 flex flex-wrap gap-2">
        {SAMPLES.map((s) => (
          <button
            key={s}
            onClick={() => setText(s)}
            className="text-sm font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-full px-3 py-1"
          >
            try: “{s.slice(0, 24)}{s.length > 24 ? "…" : ""}”
          </button>
        ))}
      </div>

      <div className="mt-6">
        <div className="text-sm font-bold text-ink/70 mb-2">
          {tokens.length} token{tokens.length === 1 ? "" : "s"}
        </div>
        <div className="flex flex-wrap gap-1.5 leading-loose">
          {tokens.map((t, i) => (
            <span
              key={i}
              className={`chip font-mono ${PALETTE[i % PALETTE.length]}`}
              title={`token id: ${t.id}`}
            >
              <span className="whitespace-pre">{t.text.replace(/\n/g, "↵")}</span>
              <span className="opacity-50 text-[0.7em]">{t.id}</span>
            </span>
          ))}
        </div>
      </div>

      <p className="text-sm text-ink/60 mt-4">
        Each colored piece is one <strong>token</strong>. The LLM sees your words as these numbered pieces, not as letters.
      </p>
    </div>
  );
}
