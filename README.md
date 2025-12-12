## Recommendation Express App

Eine kleine **Express API**, die Demo-Items verwaltet, User-Events (view/like/purchase) annimmt und daraus **Empfehlungen** berechnet.

### Start

```bash
npm install
npm run dev
# oder: npm start
```

Server läuft standardmäßig auf `http://localhost:3000`.

### API

- `GET /health`
- `GET /api/items`
- `GET /api/items/:id`
- `GET /api/users`
- `POST /api/events`

Body:

```json
{ "userId": "u1", "type": "like", "itemId": "i10" }
```

- `GET /api/recommendations?userId=u1&limit=10`

### Beispiel

```bash
curl -s http://localhost:3000/api/items | jq
curl -s -X POST http://localhost:3000/api/events \
  -H 'content-type: application/json' \
  -d '{"userId":"u1","type":"like","itemId":"i10"}' | jq
curl -s "http://localhost:3000/api/recommendations?userId=u1&limit=5" | jq
```

### Hinweise

- Events werden **nur in-memory** gespeichert (Demo). Ein Reload setzt Events zurück.
- Demo-Daten liegen in `data/items.json` und `data/users.json`.
