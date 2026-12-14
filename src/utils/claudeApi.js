// 症状と年齢を /api/analyze に送る。プロンプトはサーバー側で組み立てる。
export async function requestDiagnosis(symptoms, ageData) {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      symptoms: symptoms.map(({ name, description, severity, duration }) => ({
        name,
        description,
        severity,
        duration,
      })),
      ageData,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `API error: ${response.status}`);
  }

  const data = await response.json();
  return data.text;
}
