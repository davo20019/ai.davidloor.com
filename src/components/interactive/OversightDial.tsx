import { useMemo, useState } from "react";

type Action = {
  label: string;
  blast: number; // 0-100, harder-to-undo = higher
  hint: string;
};

const ACTIONS: Action[] = [
  { label: "Sort files into folders by topic", blast: 8, hint: "Easy to undo." },
  { label: "Draft an email (you review before sending)", blast: 15, hint: "Reversible. You're the last gate." },
  { label: "Tag photos in a private album", blast: 22, hint: "Reversible if needed." },
  { label: "Summarize 50 customer support tickets", blast: 30, hint: "Mostly reversible. Bad summaries waste time, not money." },
  { label: "Post a comment on a public forum", blast: 55, hint: "Once it's public, screenshots exist forever." },
  { label: "Send an email to a real customer", blast: 65, hint: "You can't unsend it." },
  { label: "Charge $200 to a credit card", blast: 80, hint: "Reversible with a refund, but money moves." },
  { label: "Delete 500 files in a shared drive", blast: 92, hint: "Hard or impossible to recover." },
  { label: "Deploy code straight to production", blast: 98, hint: "Worst case: outage, lost data, public incident." },
];

function modeFor(blast: number) {
  if (blast < 25) return { name: "Human out of the loop", color: "bg-mint-500", text: "text-mint-500" };
  if (blast < 60) return { name: "Human on the loop", color: "bg-sun-500", text: "text-sun-500" };
  return { name: "Human in the loop", color: "bg-coral-500", text: "text-coral-500" };
}

function modeDescription(name: string) {
  switch (name) {
    case "Human out of the loop":
      return "The agent acts on its own. A person reviews logs afterwards if at all. Best for small, easily-undone tasks.";
    case "Human on the loop":
      return "The agent acts in real time. A human watches and can pause or override. Like a pilot monitoring autopilot.";
    case "Human in the loop":
      return "The agent must ask a human to approve each risky step before it happens. Slower, but the safety net for actions with real consequences.";
  }
  return "";
}

export default function OversightDial() {
  const [blast, setBlast] = useState(30);
  const mode = useMemo(() => modeFor(blast), [blast]);
  const nearby = useMemo(
    () =>
      ACTIONS.map((a) => ({ ...a, distance: Math.abs(a.blast - blast) }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 3),
    [blast]
  );

  return (
    <div className="card p-5 md:p-7 my-6">
      <div className="font-bold">Match the oversight to the danger</div>
      <p className="text-ink/70 text-base mt-1">
        Move the dial. The more an action could damage if it goes wrong, the more a human should be in the loop.
      </p>

      <div className="mt-5 flex items-baseline justify-between">
        <label htmlFor="blast" className="text-sm font-bold">
          Blast radius: <span className="tabular-nums text-brand-700">{blast}</span>
        </label>
        <span className={`font-display font-extrabold text-lg ${mode.text}`}>{mode.name}</span>
      </div>
      <input
        id="blast"
        type="range"
        min={0}
        max={100}
        step={1}
        value={blast}
        onChange={(e) => setBlast(parseInt(e.target.value))}
        className="w-full accent-brand-600 mt-2"
      />
      <div className="relative mt-2 h-2 rounded-full bg-gradient-to-r from-mint-500 via-sun-500 to-coral-500 opacity-80" aria-hidden="true" />
      <div className="grid grid-cols-3 text-xs font-bold mt-2">
        <span className="text-mint-500">Tiny &amp; reversible</span>
        <span className="text-sun-500 text-center">Real but recoverable</span>
        <span className="text-coral-500 text-right">Hard to undo</span>
      </div>

      <div className="mt-6 rounded-2xl bg-brand-50 border-2 border-brand-200 p-4">
        <div className="flex items-start gap-3">
          <span className={`grid place-items-center shrink-0 w-9 h-9 rounded-xl ${mode.color} text-white font-display font-extrabold text-sm`}>
            {mode.name === "Human in the loop" ? "IN" : mode.name === "Human on the loop" ? "ON" : "OUT"}
          </span>
          <div>
            <div className="font-bold">{mode.name}</div>
            <p className="text-sm text-ink/75 mt-1">{modeDescription(mode.name)}</p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="text-xs font-bold uppercase tracking-wider text-ink/55 mb-2">Examples near this level</div>
        <ul className="space-y-2">
          {nearby.map((a) => (
            <li key={a.label} className="flex items-center gap-3 p-3 rounded-2xl bg-white border-2 border-black/10">
              <span className="grid place-items-center shrink-0 w-10 h-10 rounded-xl bg-ink/85 text-white font-display font-extrabold text-sm tabular-nums">
                {a.blast}
              </span>
              <div className="flex-1">
                <div className="font-bold">{a.label}</div>
                <div className="text-sm text-ink/60">{a.hint}</div>
              </div>
              <span className={`text-xs font-bold ${modeFor(a.blast).text}`}>{modeFor(a.blast).name.replace("Human ", "")}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-sm text-ink/60 mt-5">
        Rule of thumb: the harder it is to undo, the more a human should approve <em>before</em> it happens.
      </p>
    </div>
  );
}
