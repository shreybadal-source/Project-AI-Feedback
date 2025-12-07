
import fs from 'fs';
import path from 'path';

try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
        const envConfig = fs.readFileSync(envPath, 'utf8');
        const match = envConfig.match(/DATABASE_URL=(.*)/);
        if (match) {
            const url = match[1].trim().replace(/^["']|["']$/g, '');
            console.log(`DATABASE_URL protocol: ${url.split(':')[0]}`);
        } else {
            console.log("DATABASE_URL not found in .env.local");
        }
    } else {
        console.log(".env.local not found");
    }
} catch (e) {
    console.error(e);
}
