import { useEffect, useState } from "react";
import { markComplete } from "../../lib/progress";

export type Question = {
  prompt: string;
  choices: string[];
  correctIndex: number;
  explain: string;
};

export default function Quiz({ slug, questions }: { slug: string; questions: Question[] }) {
  const [picks, setPicks] = useState<(number | null)[]>(() => questions.map(() => null));
  const [submitted, setSubmitted] = useState(false);

  const score = picks.reduce((s, p, i) => (p === questions[i].correctIndex ? s + 1 : s), 0);
  const allCorrect = submitted && score === questions.length;

  useEffect(() => {
    if (allCorrect) markComplete(slug);
  }, [allCorrect, slug]);

  function reset() {
    setPicks(questions.map(() => null));
    setSubmitted(false);
  }

  return (
    <section className="card p-5 md:p-7 my-8 border-2 border-mint-300">
      <div className="flex items-baseline justify-between">
        <h3 className="font-display text-2xl font-bold">Quick check</h3>
        {submitted && (
          <div className="text-sm font-bold">
            Score: <span className={allCorrect ? "text-mint-500" : "text-coral-500"}>{score} / {questions.length}</span>
          </div>
        )}
      </div>

      <ol className="space-y-6 mt-4">
        {questions.map((q, i) => {
          const pick = picks[i];
          return (
            <li key={i}>
              <div className="font-bold text-lg">{i + 1}. {q.prompt}</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
                {q.choices.map((c, j) => {
                  const isPicked = pick === j;
                  const isCorrect = submitted && j === q.correctIndex;
                  const isWrongPick = submitted && isPicked && j !== q.correctIndex;
                  return (
                    <button
                      key={j}
                      disabled={submitted}
                      onClick={() => setPicks((arr) => arr.map((p, k) => (k === i ? j : p)))}
                      className={[
                        "text-left rounded-2xl px-4 py-3 border-2 font-medium",
                        isCorrect ? "bg-mint-300/60 border-mint-400 text-ink" :
                        isWrongPick ? "bg-coral-400/30 border-coral-400 text-ink" :
                        isPicked ? "bg-brand-100 border-brand-400" :
                        "bg-white border-black/10 hover:border-brand-300",
                      ].join(" ")}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="text-sm mt-2 text-ink/70"><strong>Why:</strong> {q.explain}</p>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex gap-3">
        {!submitted ? (
          <button
            disabled={picks.some((p) => p === null)}
            onClick={() => setSubmitted(true)}
            className="btn"
          >
            Check answers
          </button>
        ) : (
          <>
            <button onClick={reset} className="btn-ghost btn">Try again</button>
            {allCorrect && <span className="text-mint-500 font-bold self-center">Lesson complete</span>}
          </>
        )}
      </div>
    </section>
  );
}
