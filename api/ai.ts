// Server-only Vercel Function. No browser bundle imports this module.
import { handleAIRequest } from '../server/ai/service.mjs';

export default { fetch: handleAIRequest };
