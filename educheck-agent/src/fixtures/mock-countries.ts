import type { CountryProfile, Indicator } from "../schemas.js";

// SYNTHETIC TEST DATA. NOT REAL EDUCATION STATISTICS. NOT FOR PRODUCTION DISPLAY.
const indicator = (
  value: number | null,
  unit: string,
  source: string | null = "Synthetic fixture",
  observationYear: number | null = 2022,
  provenanceType: Indicator["provenanceType"] = "provided_case_study",
): Indicator => ({ value, unit, source, observationYear, provenanceType });

export const mockCountries: CountryProfile[] = [
  {
    country: { code: "TESTLAND-A", name: "Testland A" },
    year: 2022,
    dataStatus: "prediction_ready",
    indicators: {
      outOfSchoolRate: indicator(12, "%"),
      lowerSecondaryCompletionRate: indicator(61, "%"),
      gdpPerCapitaPpp: indicator(8200, "constant PPP international dollars"),
      educationExpenditurePctGdp: indicator(4.1, "% GDP"),
      pupilsPerQualifiedTeacher: indicator(43, "pupils per qualified teacher"),
      primarySchoolsWithInternetPct: indicator(null, "%", null, null, "unknown"),
    },
    learning: { predictedYears: 6.2, observedYears: 5.9, riskBand: "moderate" },
  },
  {
    country: { code: "TESTLAND-B", name: "Testland B" },
    year: 2022,
    dataStatus: "partial_profile",
    indicators: {
      outOfSchoolRate: indicator(20, "%"),
      lowerSecondaryCompletionRate: indicator(42, "%"),
      gdpPerCapitaPpp: indicator(null, "constant PPP international dollars", null, null, "unknown"),
      educationExpenditurePctGdp: indicator(5.2, "% GDP", "Synthetic fixture", 2021),
      pupilsPerQualifiedTeacher: indicator(null, "pupils per qualified teacher", null, null, "unknown"),
      primarySchoolsWithInternetPct: indicator(null, "%", null, null, "unknown"),
    },
    learning: { predictedYears: null, observedYears: 4.1, riskBand: "high" },
  },
  {
    country: { code: "TESTLAND-C", name: "Testland C" },
    year: 2022,
    dataStatus: "insufficient_data",
    indicators: {
      outOfSchoolRate: indicator(null, "%", null, null, "unknown"),
      lowerSecondaryCompletionRate: indicator(null, "%", null, null, "unknown"),
      gdpPerCapitaPpp: indicator(null, "constant PPP international dollars", null, null, "unknown"),
      educationExpenditurePctGdp: indicator(null, "% GDP", null, null, "unknown"),
      pupilsPerQualifiedTeacher: indicator(null, "pupils per qualified teacher", null, null, "unknown"),
      primarySchoolsWithInternetPct: indicator(null, "%", null, null, "unknown"),
    },
    learning: { predictedYears: null, observedYears: null, riskBand: null },
  },
];
