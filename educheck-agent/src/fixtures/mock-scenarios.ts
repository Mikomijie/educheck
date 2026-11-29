import type { ScenarioContext } from "../schemas.js";

// SYNTHETIC TEST DATA. NOT REAL EDUCATION STATISTICS. NOT FOR PRODUCTION DISPLAY.
export const mockScenario: ScenarioContext = {
  label: "Synthetic exploratory scenario",
  baseline: {
    outOfSchoolRate: 12,
    lowerSecondaryCompletionRate: 61,
    gdpPerCapitaPpp: 8200,
    predictedLearningYears: 6.2,
  },
  scenario: {
    outOfSchoolRate: 10,
    lowerSecondaryCompletionRate: 64,
    gdpPerCapitaPpp: 8200,
    predictedLearningYears: 6.4,
  },
  difference: 0.2,
};
