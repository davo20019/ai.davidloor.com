import { useState } from "react";

type Round = {
  id: string;
  topic: string;
  claims: { text: string; truthy: boolean; note: string }[];
};

const ROUNDS: Round[] = [
  {
    id: "tokyo",
    topic: "About Tokyo",
    claims: [
      {
        text: "Tokyo is the most populous metropolitan area in the world, with over 37 million people.",
        truthy: true,
        note: "Correct. The Tokyo metro area regularly ranks as the world's largest by population.",
      },
      {
        text: "Tokyo Tower was completed in 1958 and was inspired by the Eiffel Tower.",
        truthy: true,
        note: "Correct. Tokyo Tower opened in December 1958, modeled after the Eiffel Tower.",
      },
      {
        text: "Tokyo's official flower is the cherry blossom, and the city changes its flag every spring to honor the sakura season.",
        truthy: false,
        note: "Hallucination. Tokyo's official flower is actually the somei-yoshino cherry blossom, but the flag does not change with the seasons. The 'changing flag' detail is invented.",
      },
    ],
  },
  {
    id: "moon",
    topic: "About the Moon",
    claims: [
      {
        text: "The Moon is about 384,400 km from Earth on average.",
        truthy: true,
        note: "Correct. Average Earth-Moon distance is roughly 384,400 km.",
      },
      {
        text: "The Apollo 11 mission landed humans on the Moon on July 20, 1969, in the Sea of Tranquility.",
        truthy: true,
        note: "Correct. Neil Armstrong and Buzz Aldrin landed at Mare Tranquillitatis on July 20, 1969.",
      },
      {
        text: "Every full moon is visible from Antarctica, but only the December full moon is visible from the South Pole, due to the Earth's tilt.",
        truthy: false,
        note: "Hallucination. Full moons are visible from across the planet on the same night, with timing differences. The 'only-December-from-South-Pole' rule is invented.",
      },
    ],
  },
  {
    id: "shakespeare",
    topic: "About Shakespeare",
    claims: [
      {
        text: "Shakespeare wrote roughly 39 plays and 154 sonnets.",
        truthy: true,
        note: "Correct. Roughly 39 plays (the exact count is debated) and 154 sonnets.",
      },
      {
        text: "His play 'Romeo and Juliet' is set in the Italian city of Verona.",
        truthy: true,
        note: "Correct. The play is set in Verona, with a few scenes in Mantua.",
      },
      {
        text: "Shakespeare invented the word 'octopus' to describe a many-armed villain in his unfinished play 'Sea Sorrow.'",
        truthy: false,
        note: "Hallucination. 'Sea Sorrow' is not a Shakespeare play, and he did not coin 'octopus' (the word comes from Greek, much earlier). Confident-sounding nonsense.",
      },
    ],
  },
];

export default function HallucinationSpotter() {
  const [roundId, setRoundId] = useState(ROUNDS[0].id);
  const [pick, setPick] = useState<number | null>(null);
  const round = ROUNDS.find((r) => r.id === roundId)!;
  const correctIdx = round.claims.findIndex((c) => !c.truthy);
  const settled = pick !== null;
  const gotIt = settled && pick === correctIdx;

  function go(id: string) {
    setRoundId(id);
    setPick(null);
  }

  return (
    <div className="card p-5 md:p-7 my-6">
      <div className="flex flex-wrap gap-2 mb-3">
        {ROUNDS.map((r) => (
          <button
            key={r.id}
            onClick={() => go(r.id)}
            className={`text-sm font-bold rounded-full px-3 py-1.5 border-2 ${
              r.id === roundId
                ? "bg-brand-600 text-white border-brand-600"
                : "bg-white text-brand-700 border-brand-200 hover:bg-brand-50"
            }`}
          >
            {r.topic}
          </button>
        ))}
      </div>

      <div className="font-bold">An AI made these three claims. One is hallucinated. Spot it.</div>

      <ol className="space-y-3 mt-4">
        {round.claims.map((c, i) => {
          const isPicked = pick === i;
          const reveal = settled;
          const isWrongClaim = reveal && !c.truthy;
          const isPickedRight = reveal && isPicked && !c.truthy;
          const isPickedWrong = reveal && isPicked && c.truthy;
          return (
            <li key={i}>
              <button
                disabled={settled}
                onClick={() => setPick(i)}
                className={[
                  "w-full text-left p-4 rounded-2xl border-2 transition",
                  isPickedRight
                    ? "bg-mint-300/40 border-mint-400"
                    : isPickedWrong
                    ? "bg-coral-400/25 border-coral-400"
                    : isWrongClaim
                    ? "bg-coral-400/15 border-coral-400/60"
                    : isPicked
                    ? "bg-brand-50 border-brand-400"
                    : "bg-white border-black/10 hover:border-brand-300",
                ].join(" ")}
                aria-pressed={isPicked}
              >
                <div className="flex items-start gap-3">
                  <span className="grid place-items-center shrink-0 w-7 h-7 rounded-lg bg-brand-600 text-white font-extrabold text-sm">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <div className="flex-1">
                    <div className="text-base leading-relaxed">{c.text}</div>
                    {reveal && (
                      <div className={`mt-2 text-sm ${c.truthy ? "text-mint-500" : "text-coral-500"}`}>
                        <strong>{c.truthy ? "True." : "Hallucination."}</strong> {c.note}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      {!settled ? (
        <p className="text-sm text-ink/60 mt-4">Click the claim you think the AI made up.</p>
      ) : (
        <div className="mt-4 flex items-center gap-3">
          <span className={`font-bold ${gotIt ? "text-mint-500" : "text-coral-500"}`}>
            {gotIt ? "Nice catch." : "Not quite, the made-up one is in red."}
          </span>
          <button onClick={() => setPick(null)} className="btn-ghost btn text-sm">Try again</button>
        </div>
      )}
    </div>
  );
}
