const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, 'server', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const match = envContent.match(/GEMINI_API_KEY=(.*)/);
const apiKey = match ? match[1].trim() : null;

async function testRaw() {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    console.log("Fetching:", url.replace(apiKey, "HIDDEN_KEY"));

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (response.ok) {
            console.log("SUCCESS! Found models:");
            if (data.models) {
                console.log(data.models.map(m => m.name).slice(0, 5));
            } else {
                console.log("No models returned?", data);
            }
        } else {
            console.log("FAILED:", data);
        }
    } catch (e) {
        console.log("Network Error:", e.message);
    }
}

testRaw();
