import type { QuizOption } from "@/lib/minigame-types";

export interface PendingAnswer {
  questionIndex: number;
  option: QuizOption;
  questionId?: string;
  savedAt: number;
}

const STORAGE_PREFIX = "linguaquest:answer-outbox:";
const OPTIONS: QuizOption[] = ["A", "B", "C", "D"];
const memoryOutbox = new Map<string, PendingAnswer[]>();

function storageKey(roomCode: string): string {
  return `${STORAGE_PREFIX}${roomCode}`;
}

function isValidItem(value: unknown): value is PendingAnswer {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<PendingAnswer>;
  return (
    typeof item.questionIndex === "number" &&
    Number.isInteger(item.questionIndex) &&
    item.questionIndex >= 0 &&
    typeof item.option === "string" &&
    OPTIONS.includes(item.option as QuizOption)
  );
}

function normalize(items: PendingAnswer[]): PendingAnswer[] {
  return items
    .map((item) => ({
      questionIndex: item.questionIndex,
      option: item.option,
      questionId: typeof item.questionId === "string" ? item.questionId : undefined,
      savedAt: typeof item.savedAt === "number" ? item.savedAt : Date.now(),
    }))
    .sort((a, b) => a.questionIndex - b.questionIndex);
}

function persist(roomCode: string, items: PendingAnswer[]): void {
  memoryOutbox.set(roomCode, items);
  if (typeof window === "undefined") return;
  try {
    if (items.length === 0) window.localStorage.removeItem(storageKey(roomCode));
    else window.localStorage.setItem(storageKey(roomCode), JSON.stringify(items));
  } catch {
    // Storage may be unavailable (private mode/quota); in-memory outbox still works.
  }
}

export function loadOutbox(roomCode: string): PendingAnswer[] {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(storageKey(roomCode));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const items = normalize(parsed.filter(isValidItem));
          memoryOutbox.set(roomCode, items);
          return items;
        }
      }
    } catch {
      // Fall through to the in-memory copy.
    }
  }
  return [...(memoryOutbox.get(roomCode) ?? [])];
}

export function enqueueAnswer(
  roomCode: string,
  item: Omit<PendingAnswer, "savedAt"> & { savedAt?: number },
): PendingAnswer[] {
  const items = loadOutbox(roomCode).filter(
    (existing) => existing.questionIndex !== item.questionIndex,
  );
  items.push({
    questionIndex: item.questionIndex,
    option: item.option,
    questionId: item.questionId,
    savedAt: item.savedAt ?? Date.now(),
  });
  items.sort((a, b) => a.questionIndex - b.questionIndex);
  persist(roomCode, items);
  return items;
}

export function removeOutboxAnswer(roomCode: string, questionIndex: number): PendingAnswer[] {
  const items = loadOutbox(roomCode).filter((item) => item.questionIndex !== questionIndex);
  persist(roomCode, items);
  return items;
}

export function clearOutbox(roomCode: string): void {
  persist(roomCode, []);
}
