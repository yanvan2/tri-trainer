const { GarminConnect } = require('garmin-connect');
require('dotenv').config();

// Targets to find
const TARGETS = {
    "RHR (55)": 55,
    "Sleep Score (82)": 82,
    "HRV (65)": 65,
    "Duration Mins (439)": 439, // 7h * 60 + 19m
    "Duration Secs (26340)": 26340
};

function findValues(obj, path = '') {
    if (!obj) return;

    if (typeof obj !== 'object') {
        Object.entries(TARGETS).forEach(([label, val]) => {
            // loose equality for strings/numbers match
            if (obj == val) {
                console.log(`[MATCH] ${label} found at: ${path} = ${obj}`);
            }
        });
        return;
    }

    Object.keys(obj).forEach(key => {
        findValues(obj[key], path ? `${path}.${key}` : key);
    });
}

async function debugGarmin() {
    console.log("--- Garmin Forensic Search ---");
    const GC = new GarminConnect({
        username: process.env.GARMIN_EMAIL,
        password: process.env.GARMIN_PASSWORD
    });

    await GC.login();
    const today = new Date();

    // 1. Sleep
    try {
        console.log(`Fetching Sleep for ${today.toDateString()}...`);
        const sleep = await GC.getSleepData(today);
        console.log(`[VERIFY] Sleep Data Date: ${sleep.dailySleepDTO.calendarDate}`);
        console.log("Scanning Sleep Data...");
        findValues(sleep, 'SleepData');
    } catch (e) { console.log(e.message); }

    // 2. Heart Rate
    try {
        console.log("Fetching Heart Rate...");
        const hr = await GC.getHeartRate(today);
        console.log("Scanning HR Data...");
        findValues(hr, 'HeartRate');
    } catch (e) { console.log(e.message); }

    // 3. User Summary (User Metrics often live here)
    try {
        console.log("Fetching User Summary...");
        const summary = await GC.getUserSummary(today); // often has everything
        console.log("Scanning User Summary...");
        findValues(summary, 'UserSummary');
    } catch (e) { console.log("Summary failed/not avail"); }

    // 4. HRV (Raw)
    try {
        const dateStr = today.toISOString().split('T')[0];
        console.log(`Fetching HRV raw for ${dateStr}...`);
        const hrv = await GC.get(`hrv-service/hrv/${dateStr}`);
        console.log("Scanning HRV Data...");
        findValues(hrv, 'HRV');
    } catch (e) { console.log(e.message); }

}

debugGarmin();
