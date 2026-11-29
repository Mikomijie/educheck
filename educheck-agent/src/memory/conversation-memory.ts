import { DEFAULT_MAX_CONVERSATION_TURNS } from "../config.js";
import type { ConversationTurn } from "./memory-types.js";

export class ConversationMemory {
  private turns: ConversationTurn[] = [];

  constructor(private readonly maxTurns = DEFAULT_MAX_CONVERSATION_TURNS) {
    if (!Number.isInteger(maxTurns) || maxTurns < 1) {
      throw new RangeError("maxTurns must be a positive integer.");
    }
  }

  add(turn: Omit<ConversationTurn, "createdAt"> & { createdAt?: string }): void {
    this.turns.push({
      ...turn,
      createdAt: turn.createdAt ?? new Date().toISOString(),
    });
    // Bound session context so old chat history cannot grow without limit.
    if (this.turns.length > this.maxTurns) this.turns.splice(0, this.turns.length - this.maxTurns);
  }

  getRecent(): ConversationTurn[] {
    return this.turns.map((turn) => ({ ...turn }));
  }

  clear(): void {
    this.turns = [];
  }
}
