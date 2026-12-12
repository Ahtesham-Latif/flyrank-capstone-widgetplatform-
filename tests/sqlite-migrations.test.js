// Imported Modules needed for assertions,file system operations, path manipulations, and database interactions
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import knex from 'knex';
import { it } from 'node:test';


it('runs the migrations on a fresh SQLite database', async () => {
  const directory = await mkdtemp(path.join(tmpdir(), 'flyrank-'));
  const db = knex({
    client: 'sqlite3',
    connection: { filename: path.join(directory, 'test.sqlite') },
    useNullAsDefault: true,
    migrations: { directory: fileURLToPath(new URL('../src/migrations', import.meta.url)) }
  });

  try {
    const [, migrations] = await db.migrate.latest();

    assert.deepEqual(migrations, ['init_schema.js', 'init_schema_add_name_to_users.js']);
    for (const table of ['users', 'widgets', 'submissions']) {
      assert.equal(await db.schema.hasTable(table), true);
    }
    assert.equal(await db.schema.hasColumn('users', 'name'), true);
  } finally {
    await db.destroy();
    await rm(directory, { recursive: true, force: true });
  }
});
