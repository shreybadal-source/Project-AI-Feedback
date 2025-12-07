
import { analyzeReview } from './src/lib/gemini';
import fs from 'fs';
import path from 'path';

// Manual .env loading
try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
        const envConfig = fs.readFileSync(envPath, 'utf8');
        envConfig.split(/\r?\n/).forEach(line => {
            const match = line.match(/^([^=]+)=(.*)$/);
            if (match) {
                const key = match[1].trim();
                const value = match[2].trim().replace(/^["']|["']$/g, ''); // strip quotes
                process.env[key] = value;
                console.log(`Loaded key: ${key}`);
            }
        });
        console.log('Loaded .env.local');
    } else {
        console.log('File .env.local not found at:', envPath);
    }
} catch (e) {
    console.log('Could not load .env.local', e);
}

async function main() {
    console.log("Testing AI Analysis...");
    console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY ? "Set (starts with " + process.env.GEMINI_API_KEY.substring(0, 4) + ")" : "Not Set");

    try {
        const result = await analyzeReview(5, "This application is absolutely amazing and very fast!");
        console.log("Result:", JSON.stringify(result, null, 2));
    } catch (error) {
        console.error("Test Failed:", error);
    }
}

main();
