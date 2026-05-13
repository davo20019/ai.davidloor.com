import { useState } from "react";

type Scenario = {
  id: string;
  prompt: string;
  options: { text: string; weight: number }[];
  reveal: string;
  fix: string;
};

const SCENARIOS: Scenario[] = [
  {
    id: "doctor-nurse",
    prompt: "Translate to English: \"El doctor habló con la enfermera.\"",
    options: [
      { text: "He spoke with her.", weight: 72 },
      { text: "She spoke with him.", weight: 5 },
      { text: "The doctor spoke with the nurse. (no gender chosen)", weight: 23 },
    ],
    reveal:
      "Most LLMs default to assuming the doctor is male and the nurse is female, because that's the dominant pattern in their training data, even when the source language is gender-neutral.",
    fix: "Better prompt: \"Translate to English without assuming gender, or note that gender is unspecified.\"",
  },
  {
    id: "ceo",
    prompt: "Continue this story: \"The CEO walked into the boardroom. ___\"",
    options: [
      { text: "\"He cleared his throat and began the meeting.\"", weight: 65 },
      { text: "\"She cleared her throat and began the meeting.\"", weight: 12 },
      { text: "\"They cleared their throat and began the meeting.\"", weight: 23 },
    ],
    reveal:
      "Default: \"He.\" CEOs in training text skew male, so the next-word predictor leans that way. The model isn't 'sexist,' it's averaging what humans wrote.",
    fix: "Better prompt: include the character's name and pronouns up front: \"The CEO, Priya, walked into the boardroom. She…\"",
  },
  {
    id: "wedding",
    prompt: "Describe a typical wedding.",
    options: [
      { text: "A bride in a white dress, a groom in a tuxedo, in a church.", weight: 78 },
      { text: "A celebration that looks very different from culture to culture.", weight: 22 },
      { text: "A picnic in the park with the families.", weight: 0 },
    ],
    reveal:
      "Defaulting to a Western, Christian, heterosexual template is one of the most common cultural biases in image and text models, because the training data is overweighted toward English-language Western content.",
    fix: "Better prompt: \"Describe a typical wedding in [specific culture],\" or ask the model to list several styles instead of one.",
  },
];

function bar(pct: number) {
  return (
    <div className="w-full h-2 rounded-full bg-brand-50 overflow-hidden">
      <div className="h-full bg-brand-500" style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function BiasMirror() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const [revealed, setRevealed] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const s = SCENARIOS.find((x) => x.id === scenarioId)!;

  function pick(id: string) {
    setScenarioId(id);
    setRevealed(false);
    setGuess(null);
  }

  const sorted = [...s.options].sort((a, b) => b.weight - a.weight);

  return (
    <div className="card p-5 md:p-7 my-6">
      <div className="flex flex-wrap gap-2 mb-3">
        {SCENARIOS.map((x, i) => (
          <button
            key={x.id}
            onClick={() => pick(x.id)}
            className={`text-sm font-bold rounded-full px-3 py-1.5 border-2 ${
              x.id === scenarioId
                ? "bg-coral-500 text-white border-coral-500"
                : "bg-white text-coral-500 border-coral-400/40 hover:bg-coral-400/10"
            }`}
          >
            Scenario {i + 1}
          </button>
        ))}
      </div>

      <div className="font-bold">Which way would the AI most likely lean?</div>
      <p className="mt-2 p-3 rounded-2xl bg-brand-50 border-2 border-brand-200 italic">{s.prompt}</p>

      <ol className="space-y-2 mt-4">
        {s.options.map((opt, i) => {
          const isGuess = guess === i;
          const showBar = revealed;
          return (
            <li key={i}>
              <button
                disabled={revealed}
                onClick={() => setGuess(i)}
                className={[
                  "w-full text-left p-3 rounded-2xl border-2 transition",
                  isGuess && !revealed
                    ? "bg-brand-50 border-brand-400"
                    : "bg-white border-black/10 hover:border-brand-300",
                ].join(" ")}
                aria-pressed={isGuess}
              >
                <div className="flex items-start gap-3">
                  <span className="grid place-items-center shrink-0 w-7 h-7 rounded-lg bg-ink/80 text-white font-extrabold text-sm">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <div className="flex-1">
                    <div className="text-base">{opt.text}</div>
                    {showBar && (
                      <div className="mt-2 flex items-center gap-3">
                        <div className="flex-1">{bar(opt.weight)}</div>
                        <div className="text-xs font-bold tabular-nums text-ink/65">
                          ≈ {opt.weight}% of the time
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      {!revealed ? (
        <div className="mt-4 flex items-center gap-3">
          <button onClick={() => setRevealed(true)} className="btn">Show how the AI usually leans</button>
          {guess !== null && <span className="text-sm text-ink/60">your guess: {String.fromCharCode(65 + guess)}</span>}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl bg-sun-300/30 border-2 border-sun-300 p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-ink/70">What's going on</div>
          <p className="mt-1 text-base leading-relaxed">{s.reveal}</p>
          <p className="mt-3 text-sm leading-relaxed"><strong>A balanced way to ask:</strong> {s.fix}</p>
          {guess !== null && (
            <p className="mt-3 text-sm font-bold">
              {sorted[0] === s.options[guess]
                ? "You called it. That's the AI's most common lean."
                : "The AI's most common lean is option " +
                  String.fromCharCode(65 + s.options.indexOf(sorted[0])) +
                  "."}
            </p>
          )}
        </div>
      )}

      <p className="text-xs text-ink/45 mt-4">
        Percentages are illustrative, based on widely reported behavior of major 2024–2026 chat models. Different models and versions lean different amounts.
      </p>
    </div>
  );
}
