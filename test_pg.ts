
import { Client } from 'pg';
import fs from 'fs';
import path from 'path';

async function main() {
    let connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
        try {
            const envPath = path.resolve(process.cwd(), '.env.local');
            if (fs.existsSync(envPath)) {
                const envConfig = fs.readFileSync(envPath, 'utf8');
                const match = envConfig.match(/DATABASE_URL=(.*)/);
                if (match) {
                    connectionString = match[1].trim().replace(/^["']|["']$/g, '');
                }
            }
        } catch (e) {
            console.error("Could not load .env.local", e);
            return;
        }
    }

    if (!connectionString) {
        console.error("No DATABASE_URL found");
        return;
    }

    console.log("Connecting to Postgres...");
    // Mask password for logging
    const masked = connectionString.replace(/:([^:@]+)@/, ':****@');
    console.log(`URL: ${masked}`);

    const client = new Client({
        connectionString: connectionString,
    });

    try {
        await client.connect();
        console.log("Connected successfully to Postgres!");
        const res = await client.query('SELECT NOW()');
        console.log('Server time:', res.rows[0]);
        await client.end();
    } catch (err: any) { // Type as any to access connection props safely
        console.error("Connection failed:", err.message);
        if (err.code) console.error("Error code:", err.code);
    }
}

main();
