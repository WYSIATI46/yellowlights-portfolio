// Same-origin shared Yellowlights.ai service; no provider credential or model in the browser.
export async function callAI<T>(action: string, data: unknown, fetcher: typeof fetch = fetch): Promise<T> {
  const body = JSON.stringify({action,data});
  if (new TextEncoder().encode(body).length > 12000) throw new Error('These entries are too long for AI review. Shorten your reflections or continue with your own decision record.');
  let response: Response;
  try {
    response = await fetcher('/api/ai', {method:'POST',headers:{'content-type':'application/json'},body,credentials:'same-origin',signal:AbortSignal.timeout(26000)});
  } catch { throw new Error('AI is temporarily unavailable. Your entries have not been changed.'); }
  let result: any;
  try { result = await response.json(); } catch { throw new Error('AI is temporarily unavailable. Your entries are preserved.'); }
  if (!response.ok) {
    const code = result?.error?.code;
    throw new Error(code==='rate_limited'?'AI usage limit reached. Try again later or continue without AI.':code==='invalid_request'||code==='request_too_large'?'Your input is incomplete or too long. Review it or continue without AI.':code==='bad_response'?'AI returned an incomplete review. Retry or continue without AI.':'AI is temporarily unavailable. Try again or continue without AI.');
  }
  if (!result || typeof result !== 'object' || Array.isArray(result)) throw new Error('AI returned an incomplete review. Try again or continue without AI.');
  return result as T;
}
