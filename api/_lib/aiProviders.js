const DEFAULT_GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const DEFAULT_CF_MODEL = process.env.CF_AI_MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

export class ProviderError extends Error {
  constructor(provider, status, code, message) {
    super(message);
    this.name = 'ProviderError';
    this.provider = provider;
    this.status = status;
    this.code = code;
  }
}

export async function callGroq({
  systemInstruction,
  messages,
  apiKey = process.env.GROQ_API_KEY,
  model = DEFAULT_GROQ_MODEL,
  timeoutMs = 12_000,
  fetchImpl = fetch,
}) {
  if (!apiKey) {
    throw new ProviderError('groq', 503, 'NOT_CONFIGURED', 'GROQ_API_KEY is not configured.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 750,
        messages: [
          { role: 'system', content: systemInstruction },
          ...messages.map((m) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: m.text,
          })),
        ],
      }),
    });

    if (res.status === 429) {
      throw new ProviderError('groq', 429, 'RATE_LIMIT', 'Groq free tier rate limit reached.');
    }
    if (!res.ok) {
      throw new ProviderError('groq', res.status, 'HTTP_ERROR', `Groq returned HTTP ${res.status}`);
    }

    const data = await res.json();
    const reply = (data?.choices?.[0]?.message?.content || '').trim();
    if (!reply) {
      throw new ProviderError('groq', 502, 'EMPTY_RESPONSE', 'Groq returned an empty response.');
    }
    return { reply, provider: 'groq', model };
  } catch (err) {
    if (err instanceof ProviderError) throw err;
    if (err?.name === 'AbortError') {
      throw new ProviderError('groq', 504, 'TIMEOUT', 'Groq request timed out.');
    }
    throw new ProviderError('groq', 502, 'NETWORK_ERROR', 'Network error calling Groq.');
  } finally {
    clearTimeout(timer);
  }
}

export async function callCloudflare({
  systemInstruction,
  messages,
  accountId = process.env.CF_ACCOUNT_ID,
  apiToken = process.env.CF_API_TOKEN,
  model = DEFAULT_CF_MODEL,
  timeoutMs = 14_000,
  fetchImpl = fetch,
}) {
  if (!accountId || !apiToken) {
    throw new ProviderError(
      'cloudflare',
      503,
      'NOT_CONFIGURED',
      'CF_ACCOUNT_ID or CF_API_TOKEN is not configured.'
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
      accountId
    )}/ai/run/${model}`;
    const res = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiToken}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        max_tokens: 750,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemInstruction },
          ...messages.map((m) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: m.text,
          })),
        ],
      }),
    });

    if (res.status === 429) {
      throw new ProviderError(
        'cloudflare',
        429,
        'RATE_LIMIT',
        'Cloudflare Workers AI free allocation rate limit reached.'
      );
    }
    if (!res.ok) {
      throw new ProviderError(
        'cloudflare',
        res.status,
        'HTTP_ERROR',
        `Cloudflare returned HTTP ${res.status}`
      );
    }

    const data = await res.json();
    const reply = (
      data?.result?.response ||
      data?.result?.choices?.[0]?.message?.content ||
      ''
    ).trim();
    if (!reply) {
      throw new ProviderError(
        'cloudflare',
        502,
        'EMPTY_RESPONSE',
        'Cloudflare returned an empty response.'
      );
    }
    return { reply, provider: 'cloudflare', model };
  } catch (err) {
    if (err instanceof ProviderError) throw err;
    if (err?.name === 'AbortError') {
      throw new ProviderError('cloudflare', 504, 'TIMEOUT', 'Cloudflare request timed out.');
    }
    throw new ProviderError(
      'cloudflare',
      502,
      'NETWORK_ERROR',
      'Network error calling Cloudflare Workers AI.'
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function generateFreeAiReply({
  systemInstruction,
  messages,
  providers,
}) {
  const chain = providers || [
    () => callGroq({ systemInstruction, messages }),
    () => callCloudflare({ systemInstruction, messages }),
  ];

  const attempts = [];
  for (let i = 0; i < chain.length; i += 1) {
    try {
      const result = await chain[i]();
      return {
        ...result,
        fallbackUsed: i > 0,
        attempts,
      };
    } catch (err) {
      attempts.push({
        provider: err?.provider || `provider-${i}`,
        code: err?.code || 'ERROR',
        status: err?.status || 500,
      });
    }
  }

  const allErr = new Error('All free-tier AI providers are currently unavailable.');
  allErr.code = 'ALL_PROVIDERS_UNAVAILABLE';
  allErr.attempts = attempts;
  throw allErr;
}
