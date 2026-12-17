// Tiny Redis client for Upstash's REST API (free tier is plenty).
// Works with either variable naming: Upstash's own, or the one Vercel's
// Upstash integration adds (KV_REST_API_URL / KV_REST_API_TOKEN).
const URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export const hasStore = Boolean(URL && TOKEN);

export async function redis(...command) {
  if (!hasStore) throw new Error('No database configured');
  const r = await fetch(URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  const data = await r.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}
