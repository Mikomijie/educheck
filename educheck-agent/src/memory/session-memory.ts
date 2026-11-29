import type { SessionState, SessionStateUpdate } from "./memory-types.js";

export const EMPTY_SESSION_STATE: SessionState = {
  selectedCountryCode: null,
  selectedCountryName: null,
  selectedYear: null,
  currentGoal: null,
  activeScenario: null,
  comparisonCountryCode: null,
};

export class SessionMemory {
  private state: SessionState = { ...EMPTY_SESSION_STATE };

  get(): SessionState {
    return { ...this.state };
  }

  update(update: SessionStateUpdate): SessionState {
    this.state = {
      ...this.state,
      ...Object.fromEntries(
        Object.entries(update).filter(([, value]) => value !== undefined),
      ),
    };
    return this.get();
  }

  resolve(currentUiState: SessionStateUpdate): SessionState {
    // Object spread preserves explicit nulls, so a UI clear cannot revive remembered selection.
    return {
      ...this.state,
      ...Object.fromEntries(
        Object.entries(currentUiState).filter(([, value]) => value !== undefined),
      ),
    };
  }

  clear(): void {
    this.state = { ...EMPTY_SESSION_STATE };
  }
}
