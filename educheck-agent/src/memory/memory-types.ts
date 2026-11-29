export type ConversationRole = "user" | "assistant";

export interface ConversationTurn {
  role: ConversationRole;
  content: string;
  createdAt: string;
}

export interface SessionState {
  selectedCountryCode: string | null;
  selectedCountryName: string | null;
  selectedYear: number | null;
  currentGoal: string | null;
  activeScenario: string | null;
  comparisonCountryCode: string | null;
}

export type SessionStateUpdate = Partial<SessionState>;

export interface LongTermMemory {
  get(key: string): Promise<unknown | null>;
  set(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<void>;
}
