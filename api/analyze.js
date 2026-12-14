import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { awsCredentialsProvider } from '@vercel/oidc-aws-credentials-provider';

// Vercel の OIDC トークンを AWS_ROLE_ARN のロールの短期認証に交換して Bedrock を呼ぶ
const client = new BedrockRuntimeClient({
  region: 'us-east-1',
  credentials: awsCredentialsProvider({ roleArn: process.env.AWS_ROLE_ARN }),
});

// Claude Haiku 4.5（Bedrock のグローバル推論プロファイル）
const MODEL_ID = 'global.anthropic.claude-haiku-4-5-20251001-v1:0';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt } = req.body ?? {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'prompt is required' });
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
          messages: [{ role: 'user', content: prompt }],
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
