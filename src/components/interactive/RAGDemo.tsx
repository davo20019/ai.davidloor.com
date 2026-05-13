import { useState } from "react";

type Step = { who: "user" | "system" | "model"; label: string; body: string };

type Scenario = {
  id: string;
  question: string;
  steps: Step[];
};

const SCENARIOS: Scenario[] = [
  {
    id: "policy",
    question: "What's our company's vacation policy?",
    steps: [
      { who: "user", label: "You ask", body: "What's our company's vacation policy?" },
      {
        who: "system",
        label: "Turn the question into numbers",
        body: "Convert the question into a list of numbers (an embedding) so we can search by meaning.",
      },
      {
        who: "system",
        label: "Search the company wiki",
        body: 'Find the 3 most similar chunks. Top hit: "HR Policy v4.1, §2.3: 20 days of paid vacation, 1.66 days accrued per month, max carryover 5 days."',
      },
      {
        who: "system",
        label: "Hand the model the question PLUS the found text",
        body: "Prompt: \"Using the policy below, answer the question. Policy: 20 days paid vacation... Question: What's our company's vacation policy?\"",
      },
      {
        who: "model",
        label: "The model answers",
        body: "You get 20 paid vacation days per year, accruing about 1.66 days each month. You can roll over up to 5 unused days. (Source: HR Policy v4.1, §2.3)",
      },
    ],
  },
  {
    id: "recent",
    question: "Who won the chess world championship this year?",
    steps: [
      { who: "user", label: "You ask", body: "Who won the chess world championship this year?" },
      {
        who: "system",
        label: "Search a fresh news index",
        body: "Look up recent articles tagged 'chess world championship 2026'.",
      },
      {
        who: "system",
        label: "Top result",
        body: "AP News, March 2026: \"Gukesh Dommaraju defends his world championship title in a 14-game match.\"",
      },
      {
        who: "system",
        label: "Hand the model the article plus your question",
        body: "Prompt: \"Using the article below, answer the question.\"",
      },
      {
        who: "model",
        label: "The model answers",
        body: "Gukesh Dommaraju defended his title in a 14-game match in March 2026. (Source: AP News)",
      },
    ],
  },
];

function rowStyle(who: Step["who"]) {
  if (who === "user") return "bg-brand-50 border-brand-200";
  if (who === "system") return "bg-orchid-300/15 border-orchid-300";
  return "bg-mint-300/30 border-mint-300";
}

function dotStyle(who: Step["who"]) {
  if (who === "user") return "bg-brand-500";
  if (who === "system") return "bg-orchid-500";
  return "bg-mint-500";
}

export default function RAGDemo() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const [step, setStep] = useState(1);

  function pick(id: string) {
    setScenarioId(id);
    setStep(1);
  }

  return (
    <div className="card p-5 md:p-7 my-6">
      <div className="flex flex-wrap gap-2 mb-4">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => pick(s.id)}
            className={`text-sm font-bold rounded-full px-3 py-1.5 border-2 ${
              s.id === scenarioId
                ? "bg-orchid-500 text-white border-orchid-500"
                : "bg-white text-orchid-600 border-orchid-300 hover:bg-orchid-300/20"
            }`}
          >
            {s.question}
          </button>
        ))}
      </div>

      <ol className="space-y-3">
        {scenario.steps.slice(0, step).map((s, i) => (
          <li key={i} className={`flex gap-3 p-4 rounded-2xl border-2 ${rowStyle(s.who)}`}>
            <span className={`grid place-items-center shrink-0 w-9 h-9 rounded-xl ${dotStyle(s.who)} text-white font-display font-extrabold text-sm`}>
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold uppercase tracking-wider text-ink/55">{s.label}</div>
              <div className="mt-1 text-base leading-relaxed">{s.body}</div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex items-center gap-3">
        {step < scenario.steps.length ? (
          <button onClick={() => setStep(step + 1)} className="btn">
            Next step ({step}/{scenario.steps.length})
          </button>
        ) : (
          <button onClick={() => setStep(1)} className="btn-ghost btn">Replay from step 1</button>
        )}
      </div>
    </div>
  );
}
