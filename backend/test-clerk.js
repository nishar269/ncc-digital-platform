require('dotenv').config();
const { createClerkClient } = require('@clerk/backend');
const clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });

async function main() {
    try {
        const users = await clerkClient.users.getUserList();
        console.log("Users:", users.totalCount);
        if (users.data.length > 0) {
            console.log("First user:", users.data[0].id);
        }
    } catch (e) {
        console.error("Error from clerk:", e);
    }
}
main();
