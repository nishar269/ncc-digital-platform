require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');

// Ensure we use IPv4
let dbUrl = process.env.DATABASE_URL;
if (dbUrl && dbUrl.includes('@localhost')) {
    console.log('Switching localhost to 127.0.0.1 for connection reliability...');
    dbUrl = dbUrl.replace('@localhost', '@127.0.0.1');
}

console.log('Connecting to database...');

const client = new Client({
    connectionString: dbUrl,
});

async function main() {
    try {
        await client.connect();
        console.log('Connected! Fetching users...');

        // Select all columns to be safe about naming, or try to be specific
        const res = await client.query('SELECT * FROM "users" ORDER BY "createdAt" DESC LIMIT 10');

        let output = '\n===== RECENT REGISTRATIONS (Last 10) =====\n';
        if (res.rows.length === 0) {
            output += 'No users found.\n';
        } else {
            res.rows.forEach((u, i) => {
                // Check properties (Postgres driver usually returns lowercase column names if unquoted in creation, but Prisma preserves case)
                const created = u.createdAt || u.createdat; // Handle potential casing
                const regNo = u.regimentalNumber || u.regimentalnumber;
                const fName = u.firstName || u.firstname;
                const lName = u.lastName || u.lastname;

                output += `${i + 1}. ${fName} ${lName}\n`;
                output += `   Regiment: ${regNo}\n`;
                output += `   Email: ${u.email}\n`;
                output += `   Registered: ${created}\n`;
                output += '----------------------------\n';
            });
        }

        fs.writeFileSync('users_output.txt', output, 'utf8');
        console.log(output);

    } catch (err) {
        console.error('Error executing query:', err);
    } finally {
        await client.end();
    }
}

main();
