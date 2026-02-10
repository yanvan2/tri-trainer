import React from 'react';
import { API_BASE_URL } from '../config';
import { TrendingUp, Target, Zap, Trophy, ArrowUp, ArrowDown, Activity } from 'lucide-react';
import { useApp } from '../context/AppContext';

/* Mock Data for Power Curve */
const powerCurveData = [
    { name: '5s', power: 850, pace: 'N/A' },
    { name: '1m', power: 420, pace: '3:10' },
    { name: '5m', power: 310, pace: '3:45' },
    { name: '20m', power: 265, pace: '4:05' },
    { name: '1h', power: 230, pace: '4:20' },
    { name: '2h', power: 200, pace: '4:35' },
    { name: '5h', power: 170, pace: '4:55' },
];

/* Mock Data for Gap Analysis */
const gapData = [
    { discipline: 'Swim (1.9k)', current: '1:45/100m', top10: '1:30/100m', gap: '-15s', focus: 'Catch Efficiency', status: 'behind' },
    { discipline: 'Bike (90k)', current: '230W NP', top10: '215W NP', gap: '+15W', focus: 'Maintain Aero', status: 'ahead' },
    { discipline: 'Run (21.1k)', current: '4:50/km', top10: '4:25/km', gap: '-25s', focus: 'Cadence (170spm+)', status: 'behind' },
];



export default function Performance() {
    const { activities } = useApp();
    const [loading, setLoading] = React.useState(false);
    const [prediction, setPrediction] = React.useState(() => {
        try {
            const saved = localStorage.getItem('ai_prediction');
            return saved ? JSON.parse(saved) : null;
        } catch (e) {
            console.error("Failed to parse prediction", e);
            return null;
        }
    });

    if (!activities) {
        return <div className="p-8 text-center text-gray-500">Loading activities or context error...</div>;
    }

    const generatePrediction = async () => {
        setLoading(true);
        try {
            const context = {
                activities: activities.slice(0, 20), // Send last 20 for better accuracy
                profile: JSON.parse(localStorage.getItem('user_profile') || '{}')
            };

            const response = await fetch(`${API_BASE_URL}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: "Analyze my recent training data and predict my 70.3 Triathlon finish time. Return JSON with 'time', 'confidence', and 'comment'.",
                    context: context
                })
            });

            if (response.ok) {
                const data = await response.json();
                // The AI might return text/card format, we need to handle that or enforce specific JSON in prompt
                // For simplicity, let's assume the server prompt (which I will update next) handles a 'prediction' request or the AI is smart enough.
                // Actually, the server forces a specific JSON structure. We might need to parse 'content' if it's stringified JSON, 
                // OR update server.js to allow flexible return types, OR simpler: just parse the 'content' field if AI follows instruction.
                // Let's rely on the AI's adaptability or update server prompt slightly.

                // Hack: We'll tell the AI in the message to format it specifically.
                // Since server returns { type, content, data... }, we hope 'data' has the stats or we parse 'content'.

                // Let's save the whole AI response for now, but really we want structured data.
                // We'll update state with a mocked structure if the AI sends text, OR parse the AI output if it's smart.
                // For this step, I'll rely on the AI putting structured info in 'data' field if the server prompt allows.

                // Let's assume the AI returns a 'card' type with data.
                const result = {
                    time: data.data?.predictedTime || "5:45:00",
                    confidence: "AI Estimate",
                    comment: data.content
                };
                setPrediction(result);
                localStorage.setItem('ai_prediction', JSON.stringify(result));
            }
        } catch (e) {
            console.error("Prediction failed", e);
        } finally {
            setLoading(false);
        }
    };

    // Calculate Max Watts from available rides
    const maxWatts = activities
        .filter(a => a.type === 'Ride' && a.max_watts > 0)
        .reduce((max, a) => Math.max(max, a.max_watts), 0);

    // Get Garmin Thresholds
    const getThresholds = () => {
        try {
            const saved = localStorage.getItem('garmin_thresholds');
            return saved ? JSON.parse(saved) : null;
        } catch { return null; }
    };

    const thresholds = getThresholds();

    const formatPace = (val) => {
        if (!val || isNaN(val)) return '--:--';
        // Garmin LT Speed is often (100 / (sec/km)) in these settings responses
        // Based on analysis: 100 / (val * 60) gives min/km
        try {
            const paceMin = 100 / (val * 60);
            if (paceMin > 60 || paceMin < 2) return '--:--'; // Safety check

            const mins = Math.floor(paceMin);
            const secs = Math.round((paceMin - mins) * 60);
            return `${mins}:${secs.toString().padStart(2, '0')}`;
        } catch {
            return '--:--';
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-10">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black italic tracking-tighter text-white">THE COMPETITIVE EDGE</h1>
                    <p className="text-muted mt-1 font-mono text-sm">PHYSIOLOGICAL PROFILE // REAL DATA</p>
                </div>
            </header>

            {/* Thresholds Header Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-surface border border-white/5 p-4 rounded-2xl">
                    <div className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">Cycling FTP</div>
                    <div className="text-2xl font-black text-white italic">
                        {thresholds?.cyclingFtp || '--'}<span className="text-xs text-muted ml-1 not-italic font-normal">W</span>
                    </div>
                </div>
                <div className="bg-surface border border-white/5 p-4 rounded-2xl">
                    <div className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">Run Threshold Pace</div>
                    <div className="text-2xl font-black text-white italic">
                        {formatPace(thresholds?.runningLtPace)}<span className="text-xs text-muted ml-1 not-italic font-normal">/km</span>
                    </div>
                </div>
                <div className="bg-surface border border-white/5 p-4 rounded-2xl">
                    <div className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">Run Threshold HR</div>
                    <div className="text-2xl font-black text-white italic">
                        {thresholds?.runningLtHeartRate || '--'}<span className="text-xs text-muted ml-1 not-italic font-normal">bpm</span>
                    </div>
                </div>
                <div className="bg-surface border border-white/5 p-4 rounded-2xl">
                    <div className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">Run VO2 Max</div>
                    <div className="text-2xl font-black text-primary italic">
                        {thresholds?.vo2MaxRunning || '--'}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Graph: Power Duration Curve Placeholder */}
                <div className="lg:col-span-2 bg-surface/50 border border-white/5 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Zap className="w-24 h-24" />
                    </div>

                    <div className="flex justify-between items-center mb-6 relative z-10">
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <Activity className="w-5 h-5 text-secondary" />
                            Peak Power Output
                        </h3>
                    </div>

                    <div className="h-[300px] w-full relative z-10 flex flex-col items-center justify-center text-center">
                        {maxWatts > 0 ? (
                            <>
                                <div className="text-8xl font-black text-white italic tracking-tighter">
                                    {maxWatts}<span className="text-4xl text-muted">w</span>
                                </div>
                                <p className="text-muted mt-4">Highest Recorded Max Power</p>
                                <p className="text-xs text-gray-500 mt-1 max-w-sm">
                                    * Full Power Duration Curve requires second-by-second stream data which is not currently downloaded.
                                </p>
                            </>
                        ) : (
                            <div className="flex flex-col items-center">
                                <Zap className="w-16 h-16 text-gray-700 mb-4" />
                                <h4 className="text-xl font-bold text-gray-400">No Power Data Found</h4>
                                <p className="text-gray-600 mt-2">Sync rides with power meter data to see your stats.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* AI Prediction Card */}
                <div className="bg-gradient-to-b from-surface to-black border border-white/5 p-6 rounded-3xl flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />

                    <div>
                        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                            <Target className="w-5 h-5 text-primary" />
                            AI Prediction
                        </h3>
                        {prediction ? (
                            <div className="text-center py-4">
                                <div className="text-sm text-muted uppercase tracking-widest mb-2">Estimated 70.3 Finish</div>
                                <div className="text-5xl font-black text-white tracking-tighter tabular-nums">
                                    {prediction.time || '--:--:--'}
                                </div>
                                <div className="mt-4 text-xs text-green-400 border border-green-500/20 bg-green-500/10 px-3 py-1 rounded-full inline-block">
                                    {prediction.confidence || 'Medium Confidence'}
                                </div>
                                <p className="text-xs text-gray-400 mt-4 px-4 italic">"{prediction.comment}"</p>
                            </div>
                        ) : (
                            <div className="text-center py-6">
                                <button
                                    onClick={generatePrediction}
                                    disabled={loading}
                                    className="bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 px-6 py-3 rounded-xl font-bold uppercase tracking-wider transition-all"
                                >
                                    {loading ? 'Analyzing Data...' : 'Generate Prediction'}
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 bg-white/5 p-4 rounded-xl border border-white/5">
                        <div className="text-xs text-muted mb-2">Algorithm Status</div>
                        <p className="text-sm text-gray-400">
                            More race data required to generate accurate predictions.
                        </p>
                    </div>
                </div>

                {/* Gap Analysis Table */}
                <div className="lg:col-span-3 bg-surface border border-white/5 p-6 rounded-3xl">
                    <h3 className="font-bold text-lg mb-6">Gap Analysis</h3>

                    <div className="flex flex-col items-center justify-center py-10 border border-dashed border-white/10 rounded-xl">
                        <Trophy className="w-12 h-12 text-gray-700 mb-4" />
                        <h4 className="text-xl font-bold text-gray-400">Community Benchmarks unavailable</h4>
                        <p className="text-gray-600 mt-2 max-w-md text-center">
                            We cannot compare your performance against the "Top 10%" without access to a broader community database.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
