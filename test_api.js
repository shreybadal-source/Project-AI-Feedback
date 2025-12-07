
async function main() {
    console.log("Testing POST /api/feedback...");
    try {
        const response = await fetch('http://localhost:3000/api/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                rating: 5,
                review: "The UI is fantastic and the AI response is quick!",
                promptVersion: "A"
            })
        });

        if (response.ok) {
            const data = await response.json();
            console.log("✅ Success! API Response:", JSON.stringify(data, null, 2));
        } else {
            console.error("❌ API Request Failed:", response.status, response.statusText);
            const text = await response.text();
            console.error("Response:", text);
        }
    } catch (e) {
        console.error("❌ Network or Server Error:", e.message);
    }
}

main();
