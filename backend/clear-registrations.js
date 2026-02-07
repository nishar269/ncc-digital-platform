require('dotenv').config();
const { Client } = require('pg');

// Ensure IPv4
let dbUrl = process.env.DATABASE_URL;
if (dbUrl && dbUrl.includes('@localhost')) {
    dbUrl = dbUrl.replace('@localhost', '@127.0.0.1');
}

const client = new Client({ connectionString: dbUrl });

async function main() {
    try {
        await client.connect();

        console.log('Cleaning up registration data...');

        // TRUNCATE "users" table. CASCADE will remove related data in:
        // - cadet_profiles
        // - documents
        // - attendances
        // - camp_applications
        // - notifications
        // - requests
        // - achievements, etc.

        // We also clear "otps" to be clean.
        await client.query('TRUNCATE TABLE "users", "otps" CASCADE');

        console.log('Done! All users have been removed. You can now register freshly.');

    } catch (err) {
        console.error('Error clearing database:', err);
    } finally {
        await client.end();
    }
}

main();
