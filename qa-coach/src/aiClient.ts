// No SDK, model identifier, or credential in the browser.
export async function requestReview(context: unknown, data: unknown, fetcher = globalThis.fetch): Promise<string[]> {
  const body = JSON.stringify({ action: 'reasoning-coach.review', context, data });
  if (new TextEncoder().encode(body).length > 12_000) {
    throw new Error('Your decision record is too long for AI review. Shorten it or continue without AI.');
  }
  let res: Response;
  try {
    res = await fetcher('/api/ai', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body, signal: AbortSignal.timeout(26_000), credentials: 'same-origin'
    });
  } catch {
    throw new Error('AI review could not finish. Please try again when the connection is available.');
  }
  let result: any;
  try { result = await res.json(); } catch {
    throw new Error('AI review is temporarily unavailable. Please try again later.');
  }
  if (!res.ok) {
    const messages: Record<string, string> = {
      invalid_request: 'The decision record is incomplete or too long. Review your entries and try again.',
      request_too_large: 'Your decision record is too long for AI review. Shorten it or continue without AI.',
      rate_limited: 'The AI review limit has been reached. Please try again later.',
      bad_response: 'AI review returned an incomplete result. Please try again.',
    };
    const safe = typeof result?.error?.code === 'string' && Object.hasOwn(messages, result.error.code)
      ? messages[result.error.code] : 'AI review is temporarily unavailable. Please try again later.';
    throw new Error(safe);
  }
  const questions = result?.questions;
  if (!Array.isArray(questions) || questions.length < 3 || questions.length > 4 ||
      !questions.every(q => typeof q === 'string' && q.trim() && q.length <= 400) ||
      new Set(questions.map(q => q.trim().toLowerCase())).size !== questions.length) {
    throw new Error('AI review returned an incomplete result. Please try again.');
  }
  return questions.map(q => q.trim());
}
