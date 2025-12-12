function uniq(arr) {
  return Array.from(new Set(arr));
}

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.trunc(n)));
}

function computeTagAffinity(events, itemsById) {
  /** @type {Record<string, number>} */
  const tagScores = {};

  for (const e of events) {
    const item = itemsById.get(e.itemId);
    if (!item) continue;

    const weight = e.type === 'purchase' ? 4 : e.type === 'like' ? 2 : 0.5;
    for (const tag of item.tags) {
      tagScores[tag] = (tagScores[tag] ?? 0) + weight;
    }
  }

  return tagScores;
}

function computeGlobalPopularity(events) {
  /** @type {Record<string, number>} */
  const pop = {};
  for (const e of events) {
    const weight = e.type === 'purchase' ? 3 : e.type === 'like' ? 2 : 1;
    pop[e.itemId] = (pop[e.itemId] ?? 0) + weight;
  }
  return pop;
}

function scoreItem({ item, tagAffinity, globalPopularity, userSeenItemIds }) {
  if (userSeenItemIds.has(item.id)) return -Infinity;

  const tagScore = item.tags.reduce((sum, t) => sum + (tagAffinity[t] ?? 0), 0);
  const popScore = (globalPopularity[item.id] ?? 0) * 0.2;

  // small price/quality heuristic (demo)
  const qualityScore = (Number(item.rating ?? 0) || 0) * 0.3;

  return tagScore + popScore + qualityScore;
}

function diversifyByTags(sorted, limit) {
  // Simple round-robin by first tag to avoid 10x same topic
  const buckets = new Map();
  for (const r of sorted) {
    const key = r.item.tags[0] ?? 'other';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(r);
  }

  const keys = Array.from(buckets.keys());
  const out = [];

  while (out.length < limit && keys.length > 0) {
    for (let i = 0; i < keys.length && out.length < limit; i += 1) {
      const k = keys[i];
      const bucket = buckets.get(k);
      if (!bucket || bucket.length === 0) {
        keys.splice(i, 1);
        i -= 1;
        continue;
      }
      out.push(bucket.shift());
    }
  }

  return out;
}

function recommend({ items, userEvents, allEvents, limit: limitRaw }) {
  const limit = clampInt(limitRaw, 1, 50, 10);

  const itemsById = new Map(items.map((i) => [i.id, i]));
  const userSeenItemIds = new Set(userEvents.map((e) => e.itemId));

  const tagAffinity = computeTagAffinity(userEvents, itemsById);
  const globalPopularity = computeGlobalPopularity(allEvents);

  const scored = items
    .map((item) => ({
      item,
      score: scoreItem({ item, tagAffinity, globalPopularity, userSeenItemIds }),
    }))
    .filter((x) => Number.isFinite(x.score))
    .sort((a, b) => b.score - a.score);

  const diversified = diversifyByTags(scored, limit);

  // fallback if diversification couldn't fill
  const ids = new Set(diversified.map((d) => d.item.id));
  for (const s of scored) {
    if (diversified.length >= limit) break;
    if (ids.has(s.item.id)) continue;
    diversified.push(s);
    ids.add(s.item.id);
  }

  return diversified.map((r) => ({
    id: r.item.id,
    title: r.item.title,
    tags: r.item.tags,
    price: r.item.price,
    rating: r.item.rating,
    score: Number(r.score.toFixed(3)),
  }));
}

module.exports = { recommend };
