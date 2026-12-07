import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createServer } from 'vite';

// Run with: node scripts/check-journal.mjs
const expectedOrder = [
  'relevance-an-unfinished-education', 'two-systems-one-mind', 'terrible-predictions',
  'knowing-your-biases', 'human-oversight-ai', 'yellow-light', 'architects-of-judgment',
  'soldier-mapped-mind', 'mind-behind-mirror', 'two-minds-one-idea',
  'rabble-rouser-thaler', 'most-cited-man-sunstein', 'foxes-hedgehogs',
  'failure-to-disagree', 'michael-lewis', 'running-old-software', 'bias-always-bug',
  'confidence-not-accuracy', 'noise-not-hearing', 'pre-decision', 'speed-trap',
  'systemic-heuristics', 'decision-hygiene', 'biased-oracle',
  'human-judgment-algorithm', 'booking-experimentation', 'too-good-to-go',
  'psychology-of-thinking-different',
];
const archivedSlugs = ['designing-second-thought', 'german-bakery'];
const newArticleSlugs = new Set([
  'terrible-predictions', 'knowing-your-biases', 'human-oversight-ai',
  'two-systems-one-mind', 'psychology-of-thinking-different',
]);
const writtenOnlySlugs = new Set([
  'knowing-your-biases', 'human-oversight-ai',
  'two-systems-one-mind', 'psychology-of-thinking-different',
]);
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { ARTICLES } = await server.ssrLoadModule('/articles.ts');
  const { BLOG_POSTS } = await server.ssrLoadModule('/constants.tsx');
  assert.deepEqual(BLOG_POSTS.map(({ slug }) => slug), expectedOrder);
  assert.equal(ARTICLES.length, 30);
  // Fingerprint from production main 0c8bb9f: all 25 original articles,
  // including their content, stable identifiers, dates and audio associations.
  assert.equal(createHash('sha256').update(JSON.stringify(ARTICLES.filter(article => Number(article.id) <= 25))).digest('hex'),
    '75f0a96ee5d541cb503d473f2583b86b5fe2977ed7594d2ecaa49cdc9a4dc2d9');
  assert.deepEqual(ARTICLES.filter(article => !BLOG_POSTS.some(card => card.slug === article.slug)).map(article => article.slug), archivedSlugs);
  for (const registry of [ARTICLES, BLOG_POSTS]) {
    for (const key of ['id', 'slug']) {
      assert.equal(new Set(registry.map(item => item[key])).size, registry.length, `Unique ${key}`);
    }
  }
  const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const missingApprovedAudio = [];
  for (const article of ARTICLES) {
    const card = BLOG_POSTS.find(({ slug }) => slug === article.slug);
    if (card) {
      for (const key of ['title', 'date', 'readTime']) assert.equal(card[key], article[key], `${article.slug}: ${key}`);
    } else assert.ok(archivedSlugs.includes(article.slug));
    if (newArticleSlugs.has(article.slug)) {
      assert.equal(article.date, 'December 2026');
      assert.equal(card.id, article.id);
      assert.equal(card.excerpt, article.subtitle);
      const definitions = new Set([...article.content.matchAll(/^\[\^([^\]]+)\]:/gm)].map(match => match[1]));
      for (const [, reference] of article.content.matchAll(/\[\^([^\]]+)\](?!:)/g)) {
        assert.ok(definitions.has(reference), `${article.slug}: footnote ${reference}`);
      }
      const narrative = article.content.split(/^## (?:Footnotes|References|Sources|Selected Sources).*$/m)[0];
      assert.equal(article.readTime, `${Math.ceil(narrative.trim().split(/\s+/).length / 225)} min read`);
    }
    if (writtenOnlySlugs.has(article.slug)) {
      assert.equal(article.audio, undefined, `${article.slug}: deferred audio must remain absent`);
    } else if (!article.audio) missingApprovedAudio.push(article.slug);
    else assert.ok(article.audio.url.startsWith('https://v6sltbivoauquric.public.blob.vercel-storage.com/'));
    if (article.audio) {
      assert.ok(article.audio.durationSeconds > 0);
      assert.equal(article.audio.downloadUrl, `${article.audio.url}?download=1`);
    }
    const blocks = article.content.trim().split(/\n\s*\n/);
    if (Number(article.id) <= 21) assert.match(blocks.shift(), /^# [^\n]+$/);
    else {
      if (Number(article.id) <= 25) {
        assert.equal(article.date, 'November 2026');
        assert.ok(!article.content.includes('Research cutoff:'));
      }
      assert.ok(!article.content.includes(article.subtitle));
    }
    assert.equal(blocks.filter(block => /^# /.test(block)).length, 0, `${article.slug}: body title`);
    assert.notEqual(normalize(blocks[0]), normalize(article.subtitle), `${article.slug}: repeated subtitle`);
    // Two old ledes paraphrased their metadata rather than matching it exactly.
    if (['systemic-heuristics', 'designing-second-thought'].includes(article.slug)) {
      assert.equal(blocks[0], '***', `${article.slug}: body must start after the removed subtitle`);
    }
    if (article.slug === 'mind-behind-mirror') assert.match(blocks[0], /^## /);
  }
  const biography = ARTICLES.find(({ slug }) => slug === expectedOrder[0]);
  assert.equal(createHash('sha256').update(biography.content).digest('hex'), '01552f57b7a6465c6ba97ea456fc50a4dea77c2149acef827d36a76e20795d5b');
  assert.equal(biography.readTime, `${Math.ceil(biography.content.trim().split(/\s+/).length / 200)} min read`);
  assert.deepEqual(BLOG_POSTS[0].tags, ['HISTORY', 'BEHAVIORAL']);
  assert.equal(BLOG_POSTS[0].excerpt, biography.subtitle);
  assert.equal(biography.audio.durationSeconds, 1404.087438);
  const intuition = ARTICLES.find(article => article.slug === 'two-systems-one-mind');
  assert.ok(intuition.content.includes('$1.10'));
  assert.match(intuition.content, /(?:five|5) cents/i);
  assert.ok(!intuition.content.includes('$110'));
  console.log('PASS: 28 ordered cards, 30 routes, two archives, unique IDs/slugs, matching metadata, footnotes, read times, approved/deferred audio disposition, verbatim biography and correct bat-and-ball problem.');
  assert.deepEqual(missingApprovedAudio, [], `Release blocked: approved audio still needs permanent hosting: ${missingApprovedAudio.join(', ')}`);
} finally {
  await server.close();
}
