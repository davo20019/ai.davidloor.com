import { useState } from "react";

type Problem = {
  id: string;
  question: string;
  quick: { answer: string; correct: boolean };
  thinking: { steps: string[]; answer: string; correct: boolean };
};

const PROBLEMS: Problem[] = [
  {
    id: "marbles",
    question:
      "A jar has 3 red, 2 blue, and 5 green marbles. You take out one without looking, then a second without putting the first back. What's the chance both are green?",
    quick: { answer: "1/4 (about 25%)", correct: false },
    thinking: {
      steps: [
        "10 marbles total, 5 green.",
        "Chance the first is green = 5/10 = 1/2.",
        "Now 9 marbles left, 4 green.",
        "Chance the second is also green = 4/9.",
        "Multiply: (1/2) × (4/9) = 4/18 = 2/9.",
      ],
      answer: "2/9 (about 22%)",
      correct: true,
    },
  },
  {
    id: "ages",
    question:
      "Anna is 3 times as old as her brother. In 6 years, she will be only twice as old as he is. How old is Anna now?",
    quick: { answer: "Anna is 9.", correct: false },
    thinking: {
      steps: [
        "Let the brother be x years old. Then Anna is 3x.",
        "In 6 years: brother is x+6, Anna is 3x+6.",
        "We need 3x+6 = 2(x+6).",
        "3x + 6 = 2x + 12.",
        "x = 6. So the brother is 6, and Anna is 3×6 = 18.",
      ],
      answer: "Anna is 18.",
      correct: true,
    },
  },
];

export default function ReasoningDemo() {
  const [problemId, setProblemId] = useState(PROBLEMS[0].id);
  const [showThinking, setShowThinking] = useState(false);
  const [revealedSteps, setRevealedSteps] = useState(0);
  const problem = PROBLEMS.find((p) => p.id === problemId)!;

  function pick(id: string) {
    setProblemId(id);
    setShowThinking(false);
    setRevealedSteps(0);
  }

  function startThinking() {
    setShowThinking(true);
    setRevealedSteps(0);
    const total = problem.thinking.steps.length;
    let i = 0;
    const tick = () => {
      i += 1;
      setRevealedSteps(i);
      if (i < total) setTimeout(tick, 650);
    };
    setTimeout(tick, 350);
  }

  return (
    <div className="card p-5 md:p-7 my-6">
      <div className="flex flex-wrap gap-2 mb-4">
        {PROBLEMS.map((p) => (
          <button
            key={p.id}
            onClick={() => pick(p.id)}
            className={`text-sm font-bold rounded-full px-3 py-1.5 border-2 ${
              p.id === problemId
                ? "bg-orchid-500 text-white border-orchid-500"
                : "bg-white text-orchid-600 border-orchid-300 hover:bg-orchid-300/20"
            }`}
          >
            Problem {PROBLEMS.indexOf(p) + 1}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-brand-50 border-2 border-brand-200">
        <div className="text-xs font-bold uppercase tracking-wider text-brand-700">Problem</div>
        <p className="mt-1 text-lg">{problem.question}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <div className="p-4 rounded-2xl bg-coral-400/15 border-2 border-coral-400/40">
          <div className="flex items-center gap-2">
            <span className="grid place-items-center w-7 h-7 rounded-lg bg-coral-500 text-white text-xs font-extrabold">Q</span>
            <div className="font-bold">Quick guess (no thinking)</div>
          </div>
          <p className="mt-3 text-lg font-bold">{problem.quick.answer}</p>
          <p className="text-sm text-ink/60 mt-1">
            {problem.quick.correct ? "Correct by luck." : "Confident, but wrong."}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-mint-300/25 border-2 border-mint-300">
          <div className="flex items-center gap-2">
            <span className="grid place-items-center w-7 h-7 rounded-lg bg-mint-500 text-white text-xs font-extrabold">T</span>
            <div className="font-bold">Step-by-step thinking</div>
          </div>

          {!showThinking ? (
            <button onClick={startThinking} className="btn mt-3">Let it think</button>
          ) : (
            <>
              <ol className="mt-3 space-y-1.5 list-decimal list-inside text-base">
                {problem.thinking.steps.slice(0, revealedSteps).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              {revealedSteps >= problem.thinking.steps.length && (
                <p className="mt-3 text-lg font-bold">→ {problem.thinking.answer}</p>
              )}
            </>
          )}
        </div>
      </div>

      <p className="text-sm text-ink/60 mt-4">
        Same model, same question. The only difference: we let it think before it answered.
      </p>
    </div>
  );
}
