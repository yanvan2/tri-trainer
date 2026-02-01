const fs = require('fs');
const path = require('path');

// Manually read .env
const envPath = path.join(__dirname, 'server', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const match = envContent.match(/GEMINI_API_KEY=(.*)/);
const apiKey = match ? match[1].trim() : null;

async function listModels() {
    console.log("Checking available models...");
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (response.ok) {
            console.log("\n--- AVAILABLE MODELS ---");
            if (data.models) {
                data.models.forEach(m => {
                    console.log(`- ${m.name}`);
                    console.log(`  Version: ${m.version}`);
                    console.log(`  Supported Methods: ${m.supportedGenerationMethods}`);
                });
            } else {
                console.log("No models found.");
            }
        } else {
            console.log("FAILED to list models:", data);
        }
    } catch (e) {
        console.error("Network Error:", e.message);
    }
}

listModels();
