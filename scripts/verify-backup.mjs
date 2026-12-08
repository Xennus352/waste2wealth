import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
const archive = process.argv[2];
if (!archive) throw new Error('Usage: node scripts/verify-backup.mjs backups/FILE.archive.gz');
const target = 'w2w_restore_check_' + Date.now();
function shell(command, input) {
  const result = spawnSync('docker', ['compose', 'exec', '-T', '-e', `W2W_RESTORE_DB=${target}`, 'mongo', 'sh', '-c', command], { input, maxBuffer: 10 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(result.stderr.toString() || 'Backup verification command failed');
  return result.stdout.toString();
}
const auth = 'const admin=db.getSiblingDB("admin"); admin.auth(process.env.MONGO_INITDB_ROOT_USERNAME,process.env.MONGO_INITDB_ROOT_PASSWORD);';
function mongo(js) { return shell(`mongosh --quiet --eval '${auth}${js}'`); }
const absent = mongo('print(admin.adminCommand({listDatabases:1,nameOnly:true}).databases.some(x=>x.name===process.env.W2W_RESTORE_DB));');
if (!absent.trim().endsWith('false')) throw new Error('Restore target already exists; refusing');
try {
  shell('exec mongorestore --quiet --host localhost --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --archive --gzip --nsFrom "$MONGODB_DB.*" --nsTo "$W2W_RESTORE_DB.*"', await readFile(archive));
  const result = mongo('const source=db.getSiblingDB(process.env.MONGODB_DB); const restored=db.getSiblingDB(process.env.W2W_RESTORE_DB); const counts=source.getCollectionNames().map(name=>({name,source:source.getCollection(name).countDocuments({}),restored:restored.getCollection(name).countDocuments({})})); if(counts.some(x=>x.source!==x.restored)) throw new Error("Restored record counts differ"); print("Restored "+counts.length+" collections; all record counts match.");');
  console.log(result.trim());
} finally {
  mongo('db.getSiblingDB(process.env.W2W_RESTORE_DB).dropDatabase();');
}
