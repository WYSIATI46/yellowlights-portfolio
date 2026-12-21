// QA-only branch. Copy pinned coach build to portfolio origin. Never merge this branch.
import { cp, mkdir } from 'node:fs/promises';
await mkdir('dist/reasoning-coach', { recursive: true });
await cp('qa-coach/dist', 'dist/reasoning-coach', { recursive: true });
