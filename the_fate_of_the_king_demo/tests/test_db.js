process.env.DB_PATH = './test.db';

const dbModule = require('../db');
const testDb = dbModule.db;

function ensureTestEventsColumns() {
  const cols = testDb.prepare(`PRAGMA table_info(events)`).all().map(r => r.name);
  const need = [
    { name: "background_knowledge", sql: `ALTER TABLE events ADD COLUMN background_knowledge TEXT` },
    { name: "anti_repeat", sql: `ALTER TABLE events ADD COLUMN anti_repeat TEXT` },
    { name: "arc_pacing", sql: `ALTER TABLE events ADD COLUMN arc_pacing TEXT` }
  ];
  for (const c of need) if (!cols.includes(c.name)) testDb.exec(c.sql);
}
ensureTestEventsColumns();

module.exports = dbModule;
