const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { MongoClient, ObjectId, ServerApiVersion } = require('mongodb');

const LOCAL_DB_PATH = path.join(__dirname, '..', '..', 'data', 'local-db.json');

let mongoClient = null;
let activeDb = null;
let connectPromise = null;
let usingLocalFallback = false;

/**
 * Generates a 24-character MongoDB-compatible hexadecimal ID string.
 * @returns {string}
 */
function generateHexId() {
  return crypto.randomBytes(12).toString('hex');
}

/**
 * Normalizes IDs to string or ObjectId depending on the active database mode.
 * @param {string} id
 * @returns {ObjectId|string|null}
 */
function parseDbId(id) {
  if (!id) return null;
  const strId = String(id);
  if (usingLocalFallback) return strId;
  return /^[a-fA-F0-9]{24}$/.test(strId) && ObjectId.isValid(strId) ? new ObjectId(strId) : strId;
}

/**
 * Serializes documents so `_id` is always a plain string in API responses.
 * @param {object|null} doc
 * @returns {object|null}
 */
function serializeDoc(doc) {
  if (!doc) return null;
  return {
    ...doc,
    _id: doc._id ? String(doc._id) : doc._id,
  };
}

function normalizeComparable(val) {
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}(T.*)?$/.test(val)) {
    const parsed = Date.parse(val);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return val;
}

function matchesCondition(docValue, condition) {
  if (condition && typeof condition === 'object' && !(condition instanceof Date) && !(condition instanceof RegExp)) {
    if ('$regex' in condition) {
      const flags = condition.$options || '';
      const regex = new RegExp(condition.$regex, flags);
      return regex.test(String(docValue ?? ''));
    }
    const left = normalizeComparable(docValue);
    if ('$gte' in condition && !(left >= normalizeComparable(condition.$gte))) return false;
    if ('$lte' in condition && !(left <= normalizeComparable(condition.$lte))) return false;
    if ('$gt' in condition && !(left > normalizeComparable(condition.$gt))) return false;
    if ('$lt' in condition && !(left < normalizeComparable(condition.$lt))) return false;
    if ('$ne' in condition && left === normalizeComparable(condition.$ne)) return false;
    return true;
  }
  return String(docValue) === String(condition) || docValue === condition;
}

function matchesFilter(doc, filter = {}) {
  for (const [key, condition] of Object.entries(filter)) {
    if (key === '$and' && Array.isArray(condition)) {
      if (!condition.every((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    if (key === '$or' && Array.isArray(condition)) {
      if (!condition.some((sub) => matchesFilter(doc, sub))) return false;
      continue;
    }
    if (!matchesCondition(doc[key], condition)) return false;
  }
  return true;
}

function sortDocs(docs, sortSpec = {}) {
  const entries = Object.entries(sortSpec);
  if (entries.length === 0) return docs;
  return [...docs].sort((a, b) => {
    for (const [field, dir] of entries) {
      const valA = normalizeComparable(a[field]);
      const valB = normalizeComparable(b[field]);
      if (valA < valB) return dir < 0 ? 1 : -1;
      if (valA > valB) return dir < 0 ? -1 : 1;
    }
    return 0;
  });
}

function readLocalStore() {
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify({ tutors: [], bookings: [], users: [] }, null, 2));
  }
  const raw = fs.readFileSync(LOCAL_DB_PATH, 'utf8');
  return JSON.parse(raw);
}

function writeLocalStore(store) {
  fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(store, null, 2));
}

function cloneForStorage(doc) {
  const copy = { ...doc };
  for (const [k, v] of Object.entries(copy)) {
    if (v instanceof Date) copy[k] = v.toISOString();
  }
  return copy;
}

/**
 * Local file-backed collection implementing MongoDB query, aggregation, and update operators.
 */
class LocalCollection {
  constructor(name) {
    this.name = name;
  }

  _getAll() {
    const store = readLocalStore();
    return store[this.name] || [];
  }

  _saveAll(items) {
    const store = readLocalStore();
    store[this.name] = items;
    writeLocalStore(store);
  }

  find(filter = {}) {
    let results = this._getAll().filter((doc) => matchesFilter(doc, filter));
    const cursor = {
      sort(sortSpec) {
        results = sortDocs(results, sortSpec);
        return cursor;
      },
      limit(count) {
        results = results.slice(0, count);
        return cursor;
      },
      async toArray() {
        return results;
      },
    };
    return cursor;
  }

  aggregate(pipeline = []) {
    let results = [...this._getAll()];
    for (const stage of pipeline) {
      if (stage.$match) results = results.filter((doc) => matchesFilter(doc, stage.$match));
      if (stage.$sort) results = sortDocs(results, stage.$sort);
      if (typeof stage.$limit === 'number') results = results.slice(0, stage.$limit);
    }
    return {
      async toArray() {
        return results;
      },
    };
  }

  async findOne(filter = {}) {
    const found = this._getAll().find((doc) => matchesFilter(doc, filter));
    return found || null;
  }

  async insertOne(doc) {
    const items = this._getAll();
    const record = cloneForStorage({ _id: doc._id || generateHexId(), ...doc });
    items.push(record);
    this._saveAll(items);
    return { insertedId: record._id, acknowledged: true };
  }

  async insertMany(docs) {
    const items = this._getAll();
    const records = docs.map((d) => cloneForStorage({ _id: d._id || generateHexId(), ...d }));
    items.push(...records);
    this._saveAll(items);
    return { insertedCount: records.length, acknowledged: true };
  }

  async updateOne(filter, update) {
    const items = this._getAll();
    const idx = items.findIndex((doc) => matchesFilter(doc, filter));
    if (idx === -1) return { matchedCount: 0, modifiedCount: 0 };

    const target = { ...items[idx] };
    if (update.$set) {
      Object.assign(target, cloneForStorage(update.$set));
    }
    if (update.$inc) {
      for (const [field, amount] of Object.entries(update.$inc)) {
        target[field] = Number(target[field] || 0) + Number(amount);
      }
    }
    items[idx] = target;
    this._saveAll(items);
    return { matchedCount: 1, modifiedCount: 1 };
  }

  async deleteOne(filter) {
    const items = this._getAll();
    const idx = items.findIndex((doc) => matchesFilter(doc, filter));
    if (idx === -1) return { deletedCount: 0 };
    items.splice(idx, 1);
    this._saveAll(items);
    return { deletedCount: 1 };
  }

  async countDocuments(filter = {}) {
    return this._getAll().filter((doc) => matchesFilter(doc, filter)).length;
  }
}

/**
 * Connects to MongoDB if `MONGODB_URI` is set, otherwise initializes the local store.
 * Reuses active connections and in-flight connection promises across invocations.
 */
async function connectDB() {
  if (activeDb) {
    return { db: activeDb, isLocalFallback: usingLocalFallback };
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    const uri = (process.env.MONGODB_URI || '').trim();
    const dbName = (process.env.DB_NAME || 'mediqueueDB').trim();

    if (uri) {
      const client = new MongoClient(uri, {
        serverApi: {
          version: ServerApiVersion.v1,
          strict: true,
          deprecationErrors: true,
        },
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
      });

      try {
        await client.connect();
        const db = client.db(dbName);
        await db.command({ ping: 1 });
        await db.collection('users').createIndex({ email: 1 }, { unique: true });
        await db.collection('users').createIndex(
          { googleId: 1 },
          { unique: true, partialFilterExpression: { googleId: { $type: 'string' } } }
        );
        mongoClient = client;
        activeDb = db;
        usingLocalFallback = false;
        return { db: activeDb, isLocalFallback: false };
      } catch (err) {
        await client.close().catch(() => {});
        mongoClient = null;
        activeDb = null;
        throw err;
      }
    }

    usingLocalFallback = true;
    activeDb = {
      collection: (name) => new LocalCollection(name),
    };
    return { db: activeDb, isLocalFallback: true };
  })();

  try {
    return await connectPromise;
  } finally {
    connectPromise = null;
  }
}

async function closeDB() {
  if (mongoClient) {
    await mongoClient.close();
  }
  mongoClient = null;
  activeDb = null;
  connectPromise = null;
  usingLocalFallback = false;
}

function getCollection(name) {
  if (!activeDb) {
    throw new Error('Database is not connected yet. Call connectDB() first.');
  }
  return activeDb.collection(name);
}

function isLocalDbMode() {
  return usingLocalFallback;
}

module.exports = {
  connectDB,
  closeDB,
  getCollection,
  parseDbId,
  serializeDoc,
  isLocalDbMode,
};
