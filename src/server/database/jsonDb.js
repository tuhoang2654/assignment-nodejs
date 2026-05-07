const fs = require("fs/promises");
const path = require("path");

// Simple per-file write queue to avoid clobbering JSON under concurrent writes.
const writeQueues = new Map();

async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

async function ensureJsonFile(filePath, defaultValue) {
  try {
    await fs.access(filePath);
  } catch {
    await ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, JSON.stringify(defaultValue, null, 2), "utf8");
  }
}

async function readJson(filePath, defaultValue) {
  await ensureJsonFile(filePath, defaultValue);
  const raw = await fs.readFile(filePath, "utf8");
  // File rong duoc xem nhu gia tri mac dinh de tranh JSON.parse bi loi.
  if (!raw.trim()) return defaultValue;
  return JSON.parse(raw);
}

function enqueueWrite(filePath, fn) {
  const prev = writeQueues.get(filePath) || Promise.resolve();
  const next = prev.then(fn, fn);
  // Keep chain alive even if a write fails.
  writeQueues.set(filePath, next.catch(() => {}));
  return next;
}

async function writeJsonAtomic(filePath, value) {
  await ensureDir(path.dirname(filePath));
  const tmpPath = `${filePath}.${Date.now()}.tmp`;
  // Ghi vao file tam roi rename de han che file JSON bi hong khi ghi dang do.
  await fs.writeFile(tmpPath, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(tmpPath, filePath);
}

function createDb({ dataDir }) {
  function tablePath(tableName) {
    return path.join(dataDir, `${tableName}.json`);
  }

  async function list(tableName) {
    const p = tablePath(tableName);
    return await readJson(p, []);
  }

  async function getById(tableName, id) {
    const items = await list(tableName);
    return items.find((x) => Number(x.id) === Number(id)) || null;
  }

  async function insert(tableName, data) {
    const p = tablePath(tableName);
    return await enqueueWrite(p, async () => {
      const items = await readJson(p, []);
      const maxId = items.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0);
      const now = new Date().toISOString();
      // ID tang dan theo gia tri lon nhat hien co trong bang JSON.
      const item = { id: maxId + 1, ...data, createdAt: now, updatedAt: now };
      items.push(item);
      await writeJsonAtomic(p, items);
      return item;
    });
  }

  async function updateById(tableName, id, patch) {
    const p = tablePath(tableName);
    return await enqueueWrite(p, async () => {
      const items = await readJson(p, []);
      const idx = items.findIndex((x) => Number(x.id) === Number(id));
      if (idx === -1) return null;
      const now = new Date().toISOString();
      const next = { ...items[idx], ...patch, id: items[idx].id, updatedAt: now };
      items[idx] = next;
      await writeJsonAtomic(p, items);
      return next;
    });
  }

  async function deleteById(tableName, id) {
    const p = tablePath(tableName);
    return await enqueueWrite(p, async () => {
      const items = await readJson(p, []);
      const idx = items.findIndex((x) => Number(x.id) === Number(id));
      if (idx === -1) return false;
      items.splice(idx, 1);
      await writeJsonAtomic(p, items);
      return true;
    });
  }

  async function replaceAll(tableName, items) {
    const p = tablePath(tableName);
    return await enqueueWrite(p, async () => {
      await writeJsonAtomic(p, items);
      return true;
    });
  }

  return { list, getById, insert, updateById, deleteById, replaceAll };
}

module.exports = { createDb };

