const admin = db.getSiblingDB('admin');
if (!admin.auth(process.env.MONGO_INITDB_ROOT_USERNAME, process.env.MONGO_INITDB_ROOT_PASSWORD)) quit(1);
try {
  quit(admin.runCommand({ hello: 1 }).isWritablePrimary ? 0 : 1);
} catch { quit(1); }
