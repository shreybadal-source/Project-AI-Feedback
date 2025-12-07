
import { getDB } from './src/lib/sqlite';

// Mock process.cwd for loading .env if needed (though getDB should handle env loading via Next.js or dotenv if loaded)
// But since we are running with tsx, we need to ensure env is loaded.
import fs from 'fs';
import path from 'path';

// Manual .env loading for the test script context
try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
        const envConfig = fs.readFileSync(envPath, 'utf8');
        envConfig.split(/\r?\n/).forEach(line => {
            const match = line.match(/^([^=]+)=(.*)$/);
            if (match) {
                const key = match[1].trim();
                const value = match[2].trim().replace(/^["']|["']$/g, '');
                process.env[key] = value;
            }
        });
    }
} catch (e) { console.error(e); }

async function main() {
    console.log("Testing App Database Adapter...");
    try {
        const db = await getDB();
        console.log(`Database Adapter Connected.`);

        // Check for reviews table
        // Note: The adapter uses `all` or `count` query depending on implementation.
        // The adapter in sqlite.ts has `all(sql, ...params)`.

        const reviews = await db.all('SELECT COUNT(*) as count FROM reviews');
        console.log(`Review count:`, reviews[0]);

        const logs = await db.all('SELECT COUNT(*) as count FROM logs');
        console.log(`Log count:`, logs[0]);

    } catch (e) {
        console.error("Database test failed:", e);
    }
}

main();
