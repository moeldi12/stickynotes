const express = require('express');
const { z } = require('zod');

const { recommend } = require('./recommender');

const eventSchema = z.object({
  userId: z.string().min(1),
  type: z.enum(['view', 'like', 'purchase']),
  itemId: z.string().min(1),
});

function createApiRouter({ store }) {
  const router = express.Router();

  router.get('/items', (_req, res) => {
    res.json({ items: store.listItems() });
  });

  router.get('/items/:id', (req, res) => {
    const item = store.getItem(req.params.id);
    if (!item) return res.status(404).json({ error: { message: 'Item not found' } });
    return res.json({ item });
  });

  router.get('/users', (_req, res) => {
    res.json({ users: store.listUsers() });
  });

  router.get('/users/:id', (req, res) => {
    const user = store.getUser(req.params.id);
    if (!user) return res.status(404).json({ error: { message: 'User not found' } });
    return res.json({ user });
  });

  // record interactions (in-memory)
  router.post('/events', (req, res) => {
    const parsed = eventSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: { message: 'Invalid body', details: parsed.error.flatten() } });
    }

    const { userId, itemId, type } = parsed.data;

    if (!store.getUser(userId)) return res.status(404).json({ error: { message: 'User not found' } });
    if (!store.getItem(itemId)) return res.status(404).json({ error: { message: 'Item not found' } });

    const evt = { userId, itemId, type, ts: Date.now() };
    store.addEvent(evt);

    return res.status(201).json({ event: evt });
  });

  router.get('/events', (req, res) => {
    const userId = typeof req.query.userId === 'string' ? req.query.userId : undefined;
    res.json({ events: store.listEvents({ userId }) });
  });

  // recommendations
  // GET /api/recommendations?userId=u1&limit=10
  router.get('/recommendations', (req, res) => {
    const userId = typeof req.query.userId === 'string' ? req.query.userId : '';
    if (!userId) return res.status(400).json({ error: { message: 'Missing query param: userId' } });

    const user = store.getUser(userId);
    if (!user) return res.status(404).json({ error: { message: 'User not found' } });

    const limit = typeof req.query.limit === 'string' ? req.query.limit : undefined;

    const userEvents = store.listEvents({ userId });
    const allEvents = store.listEvents();

    const recs = recommend({
      items: store.listItems(),
      userEvents,
      allEvents,
      limit,
    });

    return res.json({ user, recommendations: recs });
  });

  return router;
}

module.exports = { createApiRouter };
