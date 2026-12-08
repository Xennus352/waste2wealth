import { MongoClient, type ClientSession, type Collection, type Db, type Document } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "waste2wealth";

declare global {
  var __w2wMongoClientPromise: Promise<MongoClient> | undefined;
}

let productionClientPromise: Promise<MongoClient> | undefined;

function getClientPromise(): Promise<MongoClient> {
  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it to .env.local (see .env.example).");
  }
  if (process.env.NODE_ENV === "development") {
    if (!global.__w2wMongoClientPromise) {
      global.__w2wMongoClientPromise = new MongoClient(uri, { maxPoolSize: 20, serverSelectionTimeoutMS: 5000 })
        .connect()
        .catch((error) => {
          global.__w2wMongoClientPromise = undefined;
          throw error;
        });
    }
    return global.__w2wMongoClientPromise;
  }
  if (!productionClientPromise) {
    productionClientPromise = new MongoClient(uri, { maxPoolSize: 20, serverSelectionTimeoutMS: 5000 })
      .connect()
      .catch((error) => {
        productionClientPromise = undefined;
        throw error;
      });
  }
  return productionClientPromise;
}

export async function getDb(): Promise<Db> {
  const db = (await getClientPromise()).db(dbName);
  if (!indexesReady) indexesReady = initializeIndexes(db).catch(error => { indexesReady = undefined; throw error; });
  await indexesReady;
  return db;
}

export async function getCollection<T extends Document = Document & { _id: string }>(
  name: string
): Promise<Collection<T>> {
  return (await getDb()).collection<T>(name);
}

export function newId(): string {
  return crypto.randomUUID();
}

export { ObjectId } from "mongodb";

export async function withTransaction<T>(work: (session: ClientSession) => Promise<T>): Promise<T> {
  const client = await getClientPromise();
  return client.withSession(session => session.withTransaction(() => work(session)));
}

let indexesReady: Promise<unknown> | undefined;
async function initializeIndexes(db: Db) {
  return Promise.all([
    db.collection("settings").createIndex({ key: 1 }, { unique: true }),
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("likes").createIndex({ post_id: 1, user_id: 1 }, { unique: true }),
    db.collection("comments").createIndex({ post_id: 1, created_at: 1 }),
    db.collection("notifications").createIndex({ user_id: 1, created_at: -1 }),
    db.collection("orders").createIndex({ buyer_id: 1, created_at: -1 }),
    db.collection("orders").createIndex({ seller_id: 1, created_at: -1 }),
    db.collection("transactions").createIndex({ user_id: 1, created_at: -1 }),
    db.collection("posts").createIndex({ updated_at: -1 }),
    db.collection("products").createIndex({ updated_at: -1 }),
    db.collection("password_resets").createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 }),
    db.collection("rate_limits").createIndex({ expires_at: 1 }, { expireAfterSeconds: 0 }),
    db.collection("telegram_links").createIndex({ code: 1 }, { unique: true }),
    db.collection("telegram_links").createIndex(
      { chat_id: 1 },
      { unique: true, partialFilterExpression: { chat_id: { $exists: true } } },
    ),
    db.collection("telegram_payments").createIndex({ user_id: 1, created_at: -1 }),
    db.collection("telegram_payments").createIndex({ status: 1, created_at: 1 }),
    db.collection("engagement_rewards").createIndex({ post_id: 1, type: 1, threshold: 1 }),
  ]);
}
