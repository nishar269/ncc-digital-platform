const { Client } = require('pg');

async function main() {
  const client = new Client({
    connectionString: "postgresql://postgres:Nish%40r_18@127.0.0.1:5432/ncc_db?schema=public"
  });

  try {
    await client.connect();
    const res = await client.query("UPDATE users SET role = 'SUPER_ADMIN'");
    console.log(`Updated ${res.rowCount} users to SUPER_ADMIN.`);
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

main();
