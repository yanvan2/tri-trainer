const { GarminConnect } = require('garmin-connect');
require('dotenv').config();

async function testGarmin() {
    console.log("--- Garmin Test Phase 2 ---");
    const email = process.env.GARMIN_EMAIL;
    const password = process.env.GARMIN_PASSWORD;

    const GC = new GarminConnect({ username: email, password: password });

    try {
        await GC.login();
        console.log("Login Success.");
        const userProfile = await GC.getUserProfile();
        const displayName = userProfile.displayName;
        console.log(`User: ${displayName}`);

        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`; // 2026-01-29

        // 1. Test Sleep (FIX)
        try {
            console.log("Fetching Sleep...");
            const sleep = await GC.getSleepData(today); // Corrected method
            const score = sleep.dailySleepDTO?.sleepScores?.overall?.value;
            console.log(`Sleep Score: ${score} (Raw: ${sleep.dailySleepDTO?.sleepTimeSeconds}s)`);
        } catch (e) {
            console.log("Sleep Failed:", e.message);
        }

        // 2. Test RHR
        try {
            console.log("Fetching HR...");
            const hr = await GC.getHeartRate(today);
            console.log(`RHR: ${hr.restingHeartRate}`);
            // Check for HRV in HR response?
            if (JSON.stringify(hr).includes('hrv')) console.log("!! HRV found in HR response !!");
        } catch (e) {
            console.log("HR Failed:", e.message);
        }

        // 3. Probe for HRV (Raw API)
        console.log("Probing HRV via raw API...");
        try {
            // URL from community knowledge for HRV
            const url = `https://connect.garmin.com/hrv-service/hrv/${dateStr}`;
            const hrvData = await GC.get(url);
            console.log("HRV Endpoint Success!");
            console.log(JSON.stringify(hrvData).substring(0, 200));
        } catch (e) {
            console.log("HRV Endpoint Failed:", e.message);
        }

    } catch (error) {
        console.error("Global Error:", error.message);
    }
}

testGarmin();
