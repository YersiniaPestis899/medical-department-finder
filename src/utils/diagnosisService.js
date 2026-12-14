import { requestDiagnosis } from './claudeApi';

function parseClaudeJSON(text) {
  // Strip markdown code fences if Claude wraps the JSON
  const cleaned = text.replace(/^```(?:json)?\s*/m, '').replace(/\s*```$/m, '').trim();
  return JSON.parse(cleaned);
}

export async function analyzeSymptomsWithClaude(symptoms, ageData) {
  const response = await requestDiagnosis(symptoms, ageData);
  const result = parseClaudeJSON(response);
  result.urgencyLevel = Number(result.urgencyLevel) || 2;
  return result;
}
