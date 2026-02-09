require('dotenv').config({ path: 'server/.env' });
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function testModel(modelName) {
    console.log(`Testing model: ${modelName}...`);
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hello, are you there?");
        console.log(`[SUCCESS] ${modelName}:`, result.response.text().slice(0, 50));
        return true;
    } catch (e) {
        console.log(`[FAILED] ${modelName}:`, e.message);
        return false;
    }
}

async function run() {
    // Try list of likely models
    const models = ["gemini-1.5-flash", "gemini-1.5-flash-001", "gemini-1.5-flash-latest", "gemini-pro"];

    for (const m of models) {
        if (await testModel(m)) break; // Stop at first success
    }
}

run();
