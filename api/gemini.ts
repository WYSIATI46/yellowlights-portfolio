// Retired: do not route requests to revoked provider credentials.
export default function handler(_req: any, res: any) { return res.status(410).json({error: 'Legacy AI endpoint retired. Reload the app.'}); }
