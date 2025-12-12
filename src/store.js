const path = require('path');
const fs = require('fs');

function readJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

function createStore() {
  const dataDir = path.join(__dirname, '..', 'data');

  const items = readJson(path.join(dataDir, 'items.json'));
  const users = readJson(path.join(dataDir, 'users.json'));

  // In-memory events for demo purposes
  /** @type {Array<{userId:string,type:'view'|'like'|'purchase',itemId:string,ts:number}>} */
  const events = [];

  const itemsById = new Map(items.map((i) => [i.id, i]));
  const usersById = new Map(users.map((u) => [u.id, u]));

  function listItems() {
    return items;
  }

  function getItem(id) {
    return itemsById.get(id) ?? null;
  }

  function listUsers() {
    return users;
  }

  function getUser(id) {
    return usersById.get(id) ?? null;
  }

  function addEvent(evt) {
    events.push(evt);
  }

  function listEvents({ userId } = {}) {
    if (!userId) return events.slice();
    return events.filter((e) => e.userId === userId);
  }

  return {
    listItems,
    getItem,
    listUsers,
    getUser,
    addEvent,
    listEvents,
  };
}

module.exports = { createStore };
