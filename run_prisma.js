
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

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
    console.log("Environment loaded. Running prisma generate...");
    execSync('npx prisma generate', { stdio: 'inherit' });
} catch (e) {
    console.error("Failed to run prisma generate:", e);
    process.exit(1);
}
