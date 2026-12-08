const admin = db.getSiblingDB('admin');
admin.auth(process.env.MONGO_INITDB_ROOT_USERNAME, process.env.MONGO_INITDB_ROOT_PASSWORD);
if (!admin.runCommand({ hello: 1 }).isWritablePrimary) quit(1);
const app = db.getSiblingDB(process.env.MONGODB_DB || 'waste2wealth');
if (!app.getUser(process.env.MONGO_APP_USERNAME)) {
  app.createUser({ user: process.env.MONGO_APP_USERNAME, pwd: process.env.MONGO_APP_PASSWORD, roles: [{ role: 'readWrite', db: app.getName() }] });
}
