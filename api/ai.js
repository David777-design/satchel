// POST /api/ai  { mode: 'summary'|'explain'|'exam'|'cards'|'quiz', text: string }
// → { text } for summary/explain/exam, { data: [...] } for cards/quiz
// Needs ANTHROPIC_API_KEY in your Vercel environment variables.
import { send, allow, rateLimit, body } from './_lib/http.js';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';

const PROMPTS = {
  summary: 'Write a crisp revision summary of these notes for a university student. Use short headed sections and bullet points starting with "-". Plain text only, no markdown symbols like # or **. Keep every key definition, formula and fact. End with a 3-line "Remember for the exam" list.',
  explain: 'Explain the core ideas in these notes as if to a smart first-year student who missed the lecture. Use plain language, one everyday analogy, and a small worked example if relevant. Plain text only, no markdown symbols.',
  exam: 'List the 10 most likely exam questions from these notes, mixing 2-mark, 5-mark and 10-mark questions (label each). After each, add one line on what the answer must include. Plain text only, no markdown symbols.',
  cards: 'Create 12 study flashcards from these notes. Return ONLY a JSON array, no other text: [{"q": "short question or term", "a": "concise answer, max 40 words"}].',
  quiz: 'Create a 6-question multiple-choice quiz from these notes. Return ONLY a JSON array, no other text: [{"q": "question", "options": ["4 strings"], "answer": 0, "why": "one-sentence explanation"}], where answer is the index 0-3 of the correct option.',
};
const JSON_MODES = new Set(['cards', 'quiz']);

function parseJsonArray(text) {
  const start = text.indexOf('['), end = text.lastIndexOf(']');
  if (start < 0 || end < start) throw new Error('No JSON array in reply');
  return JSON.parse(text.slice(start, end + 1));
}

export default async function handler(req, res) {
  if (!allow(req, res, ['POST'])) return;
  if (!process.env.ANTHROPIC_API_KEY) {
    return send(res, 503, { error: 'The AI study buddy is not set up yet. Add ANTHROPIC_API_KEY in your Vercel project settings.' });
  }
  if (!rateLimit(req, res, { limit: 8 })) return;

  const { mode, text } = body(req);
  if (!PROMPTS[mode]) return send(res, 400, { error: 'Unknown mode.' });
  const notes = String(text || '').trim().slice(0, 40000);
  if (notes.length < 3) return send(res, 400, { error: 'Paste some notes or a topic first.' });

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2500,
        system: 'You are a friendly, accurate study assistant for university students. Only use facts supported by the notes or well-established knowledge.',
        messages: [{ role: 'user', content: `${PROMPTS[mode]}\n\nNOTES:\n"""\n${notes}\n"""` }],
      }),
      signal: AbortSignal.timeout(55000),
    });
    const data = await r.json();
    if (!r.ok) {
      console.error('Anthropic error', r.status, data?.error);
      return send(res, 502, { error: r.status === 429 ? 'The AI is busy. Try again in a minute.' : 'The AI request failed. Check your API key and model name.' });
    }
    const reply = (data.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n').trim();
    if (JSON_MODES.has(mode)) {
      try { return send(res, 200, { data: parseJsonArray(reply) }); }
      catch { return send(res, 502, { error: 'The AI reply was not in the expected format. Try again.' }); }
    }
    send(res, 200, { text: reply });
  } catch (e) {
    console.error(e);
    send(res, 504, { error: 'The AI took too long. Try shorter notes.' });
  }
}
