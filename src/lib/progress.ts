const KEY = "aidl:progress:v1";

type ProgressMap = Record<string, { completedAt: number }>;

function read(): ProgressMap {
  if (typeof localStorage === "undefined") return {};
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ProgressMap) : {};
  } catch {
    return {};
  }
}

function write(map: ProgressMap) {
  localStorage.setItem(KEY, JSON.stringify(map));
  window.dispatchEvent(new CustomEvent("aidl:progress"));
}

export function isComplete(slug: string): boolean {
  return Boolean(read()[slug]);
}

export function markComplete(slug: string) {
  const map = read();
  if (!map[slug]) {
    map[slug] = { completedAt: Date.now() };
    write(map);
  }
}

export function reset() {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(KEY);
  window.dispatchEvent(new CustomEvent("aidl:progress"));
}

export function completedCount(): number {
  return Object.keys(read()).length;
}

export function allCompleted(): string[] {
  return Object.keys(read());
}
