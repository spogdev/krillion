import { readFile, writeFile } from 'node:fs/promises';

const env = process.env;
const id = (env.D1_DATABASE_ID || '').trim();
if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) || /^0{8}-/.test(id)) {
  console.error('Set the D1_DATABASE_ID build variable to your D1 database ID (Workers & Pages → your Worker → Settings → Build → Variables).');
  process.exit(1);
}
const dev = JSON.parse(await readFile('wrangler.jsonc', 'utf8'));
const config = {
  ...dev,
  name: (env.WORKER_NAME || 'krillion').trim(),
  d1_databases: [{ ...dev.d1_databases[0], database_name: (env.D1_DATABASE_NAME || 'krillion').trim(), database_id: id }],
  vars: { SITE_URL: (env.SITE_URL || '').trim() || 'https://krillion.workers.dev', REFERENCE_SYNC: env.REFERENCE_SYNC === 'true' ? 'true' : 'false', LOCAL_DEVELOPMENT: 'false' },
};
delete config.$schema;
if (env.R2_BUCKET?.trim()) config.r2_buckets = [{ binding: 'BUCKET', bucket_name: env.R2_BUCKET.trim() }];
else delete config.r2_buckets;
await writeFile('wrangler.production.jsonc', JSON.stringify(config, null, 2) + '\n');
console.log(`Production config: Worker ${config.name}, D1 ${config.d1_databases[0].database_name}, R2 ${config.r2_buckets ? config.r2_buckets[0].bucket_name : 'not used'}, LOCAL_DEVELOPMENT false.`);
