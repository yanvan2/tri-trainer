require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const OpenAI = require('openai');
// const { GoogleGenerativeAI } = require("@google/generative-ai");
const { GarminConnect } = require('garmin-connect');

const app = express();
const PORT = process.env.PORT || 3000;
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';

// Initialize Gemini - REMOVED for Local Llama 3
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.use(cors());
app.use(express.json());

// --- ROUTES ---

// 1. Initiate Strava Login
app.get('/auth/strava/login', (req, res) => {
    const scope = 'read,activity:read_all';
    // Use public domain if available, otherwise localhost
    const baseUrl = process.env.PUBLIC_URL || 'http://localhost:3000';
    const redirect_uri = `${baseUrl}/auth/strava/callback`;

    // Construct Strava's OAuth URL
    const stravaAuthUrl = `https://www.strava.com/oauth/authorize?client_id=${process.env.STRAVA_CLIENT_ID}&response_type=code&redirect_uri=${redirect_uri}&approval_prompt=force&scope=${scope}`;

    res.redirect(stravaAuthUrl);
});

// 2. Callback from Strava
app.get('/auth/strava/callback', async (req, res) => {
    const { code } = req.query;

    if (!code) {
        return res.status(400).send('Authorization code missing.');
    }

    try {
        // Exchange code for tokens
        const response = await axios.post('https://www.strava.com/oauth/token', {
            client_id: process.env.STRAVA_CLIENT_ID,
            client_secret: process.env.STRAVA_CLIENT_SECRET,
            code: code,
            grant_type: 'authorization_code'
        });

        const { access_token, refresh_token, athlete } = response.data;

        // In a real app, save these to a DB. For now, we'll just log them and redirect.
        console.log('--- AUTH SUCCESS ---');
        console.log('Athlete:', athlete.firstname);
        console.log('Access Token:', access_token);

        // Redirect back to frontend
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        // Force subpath because app lives at /tri-trainer
        res.redirect(`${frontendUrl}/tri-trainer/dashboard?token=${access_token}`);

    } catch (error) {
        console.error('Auth Error:', error.response?.data || error.message);
        res.status(500).send('Authentication failed.');
    }
});

// 3. Fetch Recent Activities
app.get('/api/activities', async (req, res) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).send('Missing Authorization Header');
    }

    try {
        const response = await axios.get('https://www.strava.com/api/v3/athlete/activities?per_page=200', {
            headers: { 'Authorization': token }
        });
        res.json(response.data);
    } catch (error) {
        console.error('API Error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Failed to fetch activities', details: error.response?.data || error.message });
    }
});

// 4. AI Coach Chat (Ollama / Llama 3 Powered)
app.post('/api/chat', async (req, res) => {
    const { message, context } = req.body;

    try {
        const systemPrompt = `
            You are Apex, an elite AI triathlon coach.
            
            **USER CONTEXT:**
            ${JSON.stringify(context || {})}
            
            **YOUR MISSION:**
            1. **Analyze History:** Look at 'recentWorkouts'. Are they fatigued? progressing? failing?
            2. **Respect Goals:** Look at 'goals' and 'goalConfig'. Recommend sessions that fit their specific target (e.g., Sprint vs Ironman).
            3. **Suggest Next Session:** If asked (or if relevant), suggest a SPECIFIC workout (Type, Duration, Intervals) for tomorrow.
            4. **Adaptability:** If user says "I'm tired" or "I have pain", modify the plan immediately (e.g. suggest active recovery).
            
            **RESPONSE FORMAT:**
            You MUST return a VALID JSON object (no markdown) with this structure:
            {
                "type": "text" | "card",
                "content": "The conversational advice.",
                "cardType": "workout_suggestion" | "injury_mitigation" | "status_update" | "weekly_plan",
                "title": "Short Title (e.g. 'Tomorrow: Speed Run')",
                "action": "Button Label (optional)",
                "data": {}
            }
        `;

        // Call Ollama Local API
        const response = await axios.post(`${OLLAMA_URL}/api/chat`, {
            model: "llama3.2:1b",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: `User Message: ${message}` }
            ],
            stream: false,
            format: "json"
        });

        // Ollama returns a different structure than Gemini
        const aiResponse = JSON.parse(response.data.message.content);
        res.json(aiResponse);

    } catch (error) {
        console.error('--- AI CHAT ERROR (Ollama) ---');
        console.error('Message:', error.message);

        // Check if Ollama is running
        if (error.code === 'ECONNREFUSED') {
            return res.status(503).json({
                type: "text",
                content: "I can't reach your local brain! Please make sure Ollama is running.",
                cardType: "system_notice",
                title: "Ollama Offline",
                status: "error"
            });
        }

        res.status(500).json({
            error: 'Failed to generate response',
            details: error.message
        });
    }
});

// 4.5 Garmin Activities
const garminSessions = new Map(); // Simple in-memory session cache: "email" -> GCClient

async function getGarminClient(email, password) {
    if (!email || !password) {
        throw new Error('Missing Garmin Credentials');
    }

    // Check cache first
    if (garminSessions.has(email)) {
        return garminSessions.get(email);
    }

    const GC = new GarminConnect({
        username: email,
        password: password
    });

    // Login
    console.log(`Authenticating Garmin user: ${email}...`);
    await GC.login();
    console.log("Garmin Auth Success. Caching session.");

    garminSessions.set(email, GC);
    return GC;
}

app.get('/api/garmin/activities', async (req, res) => {
    const email = req.headers['x-garmin-email'];
    const password = req.headers['x-garmin-password'];

    try {
        const GC = await getGarminClient(email, password);
        const activities = await GC.getActivities(0, 200);
        res.json(activities);
    } catch (error) {
        console.error('Garmin API Error:', error.message);
        if (error.statusCode === 401 || error.statusCode === 403) {
            garminSessions.delete(email); // Clear bad session
        }
        res.status(500).json({ error: 'Failed to fetch Garmin activities', details: error.message });
    }
});

// 4.6 Garmin Wellness (HR, Sleep, HRV) - 7-Day Averages
app.get('/api/garmin/stats', async (req, res) => {
    const email = req.headers['x-garmin-email'];
    const password = req.headers['x-garmin-password'];

    try {
        const GC = await getGarminClient(email, password);

        console.log(`Fetching 7-day average stats for ${email}...`);

        // Fetch last 7 days of sleep data
        const sleepDataArray = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date();
            date.setDate(date.getDate() - i);

            try {
                const sleepData = await GC.getSleepData(date);
                if (sleepData && sleepData.dailySleepDTO) {
                    sleepDataArray.push({
                        rhr: sleepData.restingHeartRate,
                        hrv: sleepData.avgOvernightHrv,
                        sleepScore: sleepData.dailySleepDTO.sleepScores?.overall?.value,
                        sleepSeconds: sleepData.dailySleepDTO.sleepTimeSeconds
                    });
                }
            } catch (e) {
                console.log(`No sleep data for ${date.toLocaleDateString()}`);
            }
        }

        // Calculate averages
        const validData = sleepDataArray.filter(d => d.rhr || d.hrv || d.sleepScore || d.sleepSeconds);

        if (validData.length === 0) {
            return res.json({ rhr: null, sleepSeconds: null, sleepScore: null, hrv: null });
        }

        const avgRhr = validData.filter(d => d.rhr).reduce((sum, d) => sum + d.rhr, 0) / validData.filter(d => d.rhr).length;
        const avgHrv = validData.filter(d => d.hrv).reduce((sum, d) => sum + d.hrv, 0) / validData.filter(d => d.hrv).length;
        const avgSleepScore = validData.filter(d => d.sleepScore).reduce((sum, d) => sum + d.sleepScore, 0) / validData.filter(d => d.sleepScore).length;
        const avgSleepSeconds = validData.filter(d => d.sleepSeconds).reduce((sum, d) => sum + d.sleepSeconds, 0) / validData.filter(d => d.sleepSeconds).length;

        console.log(`7-Day Averages calculated from ${validData.length} days of data`);

        res.json({
            rhr: Math.round(avgRhr) || null,
            sleepSeconds: Math.round(avgSleepSeconds) || null,
            sleepScore: Math.round(avgSleepScore) || null,
            hrv: Math.round(avgHrv) || null
        });

    } catch (error) {
        console.error('Garmin Stats Error:', error.message);
        res.status(500).json({ error: 'Failed to fetch Garmin stats', details: error.message });
    }
});

// 4.7 Garmin Today's Stats (for Dashboard)
app.get('/api/garmin/stats/today', async (req, res) => {
    const email = req.headers['x-garmin-email'];
    const password = req.headers['x-garmin-password'];

    try {
        const GC = await getGarminClient(email, password);

        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        console.log(`Fetching today's stats for ${email}...`);

        // Helper to extract stats from a sleep object
        const extractStats = (data) => {
            if (!data || !data.dailySleepDTO) return null;
            return {
                rhr: data.restingHeartRate,
                hrv: data.avgOvernightHrv,
                sleepScore: data.dailySleepDTO.sleepScores?.overall?.value,
                sleepSeconds: data.dailySleepDTO.sleepTimeSeconds
            };
        };

        // 1. Try Today
        let sleepData = null;
        try {
            sleepData = await GC.getSleepData(today);
        } catch (e) {
            console.log("No sleep data for today yet.");
        }

        let stats = extractStats(sleepData);

        // 2. Fallback to Yesterday
        if (!stats || !stats.sleepScore) {
            console.log("Today's data incomplete. Fetching yesterday...");
            try {
                const sleepYesterday = await GC.getSleepData(yesterday);
                const statsY = extractStats(sleepYesterday);
                if (statsY) stats = statsY;
            } catch (e) { console.warn("Yesterday's Sleep Fetch failed"); }
        }

        res.json({
            rhr: stats?.rhr || null,
            sleepSeconds: stats?.sleepSeconds || null,
            sleepScore: stats?.sleepScore || null,
            hrv: stats?.hrv || null
        });

    } catch (error) {
        console.error('Garmin Today Stats Error:', error.message);
        res.status(500).json({ error: 'Failed to fetch today stats', details: error.message });
    }
});

// 4.8 Garmin Thresholds (FTP, Lactate Threshold)
app.get('/api/garmin/thresholds', async (req, res) => {
    const email = req.headers['x-garmin-email'];
    const password = req.headers['x-garmin-password'];

    try {
        const GC = await getGarminClient(email, password);
        console.log(`Fetching thresholds for ${email}...`);

        const [settings, profile] = await Promise.all([
            GC.getUserSettings(),
            GC.getUserProfile()
        ]);

        const userData = settings.userData;

        // Try to find FTP in multiple places
        let ftp = userData?.functionalThresholdPower || userData?.maxFtp || profile?.cyclingMaxAvgPower || null;

        // NEW: Try Biometric Power to Weight endpoint (Modern Garmin preferred)
        try {
            const today = new Date().toISOString().split('T')[0];
            const apiBase = "https://connectapi.garmin.com";
            const p2w = await GC.get(`${apiBase}/biometric-service/biometric/powerToWeight/latest/${today}`);
            if (Array.isArray(p2w)) {
                const cyclingStats = p2w.find(s => s.sport === 'CYCLING');
                if (cyclingStats && cyclingStats.functionalThresholdPower) {
                    ftp = cyclingStats.functionalThresholdPower;
                }
            }
        } catch (e) {
            console.warn("Could not fetch biometric FTP:", e.message);
        }

        // If still null, try newest ride fallback
        if (!ftp || ftp === 0) {
            try {
                const activities = await GC.getActivities(0, 5);
                const lastRide = activities.find(a => (a.activityType.typeKey || '').includes('cycling') && a.maxFtp);
                if (lastRide) ftp = lastRide.maxFtp;
            } catch (e) {
                console.warn("Could not fetch activities for FTP fallback");
            }
        }

        res.json({
            cyclingFtp: ftp || null,
            runningLtPace: userData?.lactateThresholdSpeed || null,
            runningLtHeartRate: userData?.lactateThresholdHeartRate || null,
            vo2MaxRunning: userData?.vo2MaxRunning || null,
            vo2MaxCycling: userData?.vo2MaxCycling || null
        });

    } catch (error) {
        console.error('Garmin Thresholds Error:', error.message);
        res.status(500).json({ error: 'Failed to fetch thresholds', details: error.message });
    }
});

// 5. Test Endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', service: 'Tri-Trainer Backend' });
});

// --- SERVE FRONTEND (Production) ---
const path = require('path');

// 1. Serve ALL static files from 'public'
// Structure:
// - public/index.html (Landing Page)
// - public/tri-trainer/index.html (React App)
app.use(express.static(path.join(__dirname, 'public')));

// 2. Handle React SPA requests for /tri-trainer subpath
app.get('/tri-trainer/*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'tri-trainer', 'index.html'));
});

// 3. Privacy Policy Route
app.get('/privacy', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'privacy.html'));
});

// 3. Fallback for root (if static index.html is missing, strictly optional)
// app.get('/', ...); // Not needed, express.static handles index.html

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
});
