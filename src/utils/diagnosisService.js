import { invokeClaudeModel } from './claudeApi';

function parseClaudeJSON(text) {
  // Strip markdown code fences if Claude wraps the JSON
  const cleaned = text.replace(/^```(?:json)?\s*/m, '').replace(/\s*```$/m, '').trim();
  return JSON.parse(cleaned);
}

export async function analyzeSymptomsWithClaude(symptoms, ageData) {
  const normalizedSymptoms = symptoms.map(s => ({
    name: s.name,
    description: s.description || '',
    severity: s.severity || '3',
    duration: s.duration || '',
  }));

  const getAgeDescription = (d) => {
    if (d.exactAge) return `${d.age}歳`;
    return `${d.ageRange}の${d.label}`;
  };

  const getAgeGuidance = (d) => {
    if (d.exactAge) {
      if (d.age <= 15) return '小児科での診療も検討可能です。';
      if (d.age >= 65) return '高齢者特有の症状にも注意が必要です。';
      return '成人の専門診療科での診療が適切です。';
    }
    if (d.max <= 15) return '小児科での診療を中心に検討します。';
    if (d.min >= 65) return '高齢者特有の症状に配慮が必要です。';
    if (d.min >= 16) return '成人の専門診療科を中心に検討します。';
    return '年齢層に応じた適切な診療科を検討します。';
  };

  const prompt = `あなたは総合診療医として、患者の症状から最適な診療科を提案してください。

[患者基本情報]
• 患者: ${getAgeDescription(ageData)}
• ${getAgeGuidance(ageData)}
• 主訴: ${normalizedSymptoms.map(s => s.name).join('、')}

[詳細な症状情報]
${normalizedSymptoms.map((s, i) => `症状${i + 1}: ${s.name}${s.description ? '\n状態: ' + s.description : ''}${s.duration ? '\n期間: ' + s.duration : ''}${s.severity ? '\n強さ: ' + s.severity + '/5' : ''}`).join('\n\n')}

[診療科選択の注意事項]
• この年齢層（${getAgeDescription(ageData)}）に最適な診療科を選択してください
• 症状の組み合わせを考慮して最適な診療科を選択してください
• 内科系: 消化器内科、循環器内科、呼吸器内科、神経内科など
• 外科系: 消化器外科、心臓血管外科、脳神経外科など
• その他: 耳鼻咽喉科、眼科、皮膚科、整形外科、精神科、救急科など

[回答形式]
JSONのみで回答してください（マークダウン不要）:
{
  "recommendedDepartment": "最適な診療科",
  "alternativeDepartments": ["その他の検討可能な診療科"],
  "urgencyLevel": 2,
  "recommendations": ["受診までの注意点"],
  "warningSigns": ["この症状が出たらすぐ受診"],
  "preventiveMeasures": ["気をつけること"],
  "reasoningNotes": "診療科選択の理由"
}`;

  const response = await invokeClaudeModel(prompt);
  const result = parseClaudeJSON(response);
  result.urgencyLevel = Number(result.urgencyLevel) || 2;
  return result;
}
