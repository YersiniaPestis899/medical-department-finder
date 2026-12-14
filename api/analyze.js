import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { awsCredentialsProvider } from '@vercel/oidc-aws-credentials-provider';

// Vercel の OIDC トークンを AWS_ROLE_ARN のロールの短期認証に交換して Bedrock を呼ぶ
const client = new BedrockRuntimeClient({
  region: 'us-east-1',
  credentials: awsCredentialsProvider({ roleArn: process.env.AWS_ROLE_ARN }),
});

// Claude Haiku 4.5（Bedrock のグローバル推論プロファイル）
const MODEL_ID = 'global.anthropic.claude-haiku-4-5-20251001-v1:0';

// プロンプトはサーバーで組み立て、受け取るのは症状と年齢だけにする
// （任意のプロンプトを通すと、誰でも使える Claude の中継になってしまうため）
const MAX_SYMPTOMS = 10;
const MAX_TEXT_LENGTH = 100;
const SEVERITIES = ['1', '2', '3', '4', '5'];

const toText = (value) => (typeof value === 'string' ? value.trim().slice(0, MAX_TEXT_LENGTH) : '');

const toAge = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= 130 ? n : null;
};

export function parseInput(body) {
  const { symptoms, ageData } = body ?? {};
  if (!Array.isArray(symptoms) || symptoms.length === 0 || symptoms.length > MAX_SYMPTOMS) return null;
  if (!ageData || typeof ageData !== 'object') return null;

  const parsedSymptoms = symptoms.map((s) => ({
    name: toText(s?.name),
    description: toText(s?.description),
    severity: SEVERITIES.includes(String(s?.severity)) ? String(s.severity) : '3',
    duration: toText(s?.duration),
  }));
  if (parsedSymptoms.some((s) => !s.name)) return null;

  if (ageData.exactAge) {
    const age = toAge(ageData.age);
    return age === null ? null : { symptoms: parsedSymptoms, ageData: { exactAge: true, age } };
  }
  const min = toAge(ageData.min);
  const max = toAge(ageData.max);
  const label = toText(ageData.label);
  if (min === null || max === null || min > max || !label) return null;
  return {
    symptoms: parsedSymptoms,
    ageData: { exactAge: false, label, ageRange: `${min}-${max}`, min, max },
  };
}

const getAgeDescription = (d) => (d.exactAge ? `${d.age}歳` : `${d.ageRange}の${d.label}`);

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

export function buildPrompt({ symptoms, ageData }) {
  return `あなたは総合診療医として、患者の症状から最適な診療科を提案してください。

[患者基本情報]
• 患者: ${getAgeDescription(ageData)}
• ${getAgeGuidance(ageData)}
• 主訴: ${symptoms.map(s => s.name).join('、')}

[詳細な症状情報]
${symptoms.map((s, i) => `症状${i + 1}: ${s.name}${s.description ? '\n状態: ' + s.description : ''}${s.duration ? '\n期間: ' + s.duration : ''}${s.severity ? '\n強さ: ' + s.severity + '/5' : ''}`).join('\n\n')}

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
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const input = parseInput(req.body);
  if (!input) {
    return res.status(400).json({ error: 'symptoms and ageData are required' });
  }

  try {
    const response = await client.send(
      new InvokeModelCommand({
        modelId: MODEL_ID,
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify({
          anthropic_version: 'bedrock-2023-05-31',
          max_tokens: 1024,
          messages: [{ role: 'user', content: buildPrompt(input) }],
        }),
      })
    );
    const result = JSON.parse(new TextDecoder().decode(response.body));

    return res.status(200).json({ text: result.content[0].text });
  } catch (error) {
    console.error('Bedrock error:', error);
    return res.status(500).json({ error: 'Failed to analyze symptoms' });
  }
}
