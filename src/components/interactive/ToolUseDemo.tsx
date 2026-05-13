import { useState } from "react";

type Step = { who: "model" | "tool" | "user"; label: string; body: string };

type Scenario = {
  id: string;
  question: string;
  tool: string;
  steps: Step[];
};

const SCENARIOS: Scenario[] = [
  {
    id: "weather",
    question: "What's the weather in Tokyo right now?",
    tool: "get_weather(city)",
    steps: [
      { who: "user", label: "You ask", body: "What's the weather in Tokyo right now?" },
      {
        who: "model",
        label: "The model thinks",
        body: "I don't know live weather. I have a tool called get_weather. Let me call it with city=\"Tokyo\".",
      },
      {
        who: "tool",
        label: "Tool runs",
        body: 'get_weather("Tokyo") → { temp: 18°C, condition: "partly cloudy" }',
      },
      {
        who: "model",
        label: "The model answers",
        body: "It's about 18°C and partly cloudy in Tokyo right now.",
      },
    ],
  },
  {
    id: "math",
    question: "What is 47 × 312?",
    tool: "calculator(expr)",
    steps: [
      { who: "user", label: "You ask", body: "What is 47 × 312?" },
      {
        who: "model",
        label: "The model thinks",
        body: "Multiplying big numbers is risky. I'll use the calculator tool to be sure.",
      },
      { who: "tool", label: "Tool runs", body: 'calculator("47 * 312") → 14664' },
      { who: "model", label: "The model answers", body: "47 × 312 = 14,664." },
    ],
  },
  {
    id: "facts",
    question: "How tall is Mount Everest in feet?",
    tool: "lookup(query)",
    steps: [
      { who: "user", label: "You ask", body: "How tall is Mount Everest in feet?" },
      {
        who: "model",
        label: "The model thinks",
        body: "I think I remember the answer, but a fact this specific is worth checking. I'll call the lookup tool.",
      },
      {
        who: "tool",
        label: "Tool runs",
        body: 'lookup("height of Mount Everest in feet") → "29,032 ft (8,849 m)"',
      },
      { who: "model", label: "The model answers", body: "Mount Everest is about 29,032 feet tall." },
    ],
  },
];

function rowStyle(who: Step["who"]) {
  if (who === "user") return "bg-brand-50 border-brand-200";
  if (who === "model") return "bg-white border-black/10";
  return "bg-mint-300/30 border-mint-300";
}

function dotStyle(who: Step["who"]) {
  if (who === "user") return "bg-brand-500";
  if (who === "model") return "bg-ink";
  return "bg-mint-500";
}

export default function ToolUseDemo() {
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
                ? "bg-brand-600 text-white border-brand-600"
                : "bg-white text-brand-700 border-brand-200 hover:bg-brand-50"
            }`}
          >
            {s.question}
          </button>
        ))}
      </div>

      <div className="text-sm text-ink/60 font-bold mb-3">
        Available tool: <span className="font-mono bg-sun-300/40 px-2 py-0.5 rounded-md text-ink">{scenario.tool}</span>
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
