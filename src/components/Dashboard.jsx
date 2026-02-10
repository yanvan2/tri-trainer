import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { API_BASE_URL } from '../config';
import { RefreshCw, TrendingUp, Activity, Zap, CheckCircle, AlertCircle, Clock, Play } from 'lucide-react';
import { ProgressRing } from './ProgressRing';
import GarminLoginModal from './GarminLoginModal';
import { motion } from 'framer-motion';

export default function Dashboard() {
    const { activities, setActivities } = useApp();
    const [profile, setProfile] = useState(null);
    const [showGarminModal, setShowGarminModal] = useState(false);

    // Load User Profile
    useEffect(() => {
        try {
            const saved = localStorage.getItem('user_profile');
            if (saved) setProfile(JSON.parse(saved));
        } catch (e) {
            console.error("Failed to load profile", e);
        }
    }, []);

    // --- Readiness Logic ---
    const [readiness, setReadiness] = useState(null);

    useEffect(() => {
        try {
            const stats = localStorage.getItem('garmin_stats_today');
            if (stats) {
                const parsed = JSON.parse(stats);
                // Simple internal readiness calc:
                // If Sleep Score > 80 -> High, > 50 -> Medium, else Low.
                // Or if Sleep Score is missing, check RHR vs typical (not available yet check).
                // Let's rely on Sleep Score if available.
                let score = parsed.sleepScore;
                let rhr = parsed.rhr;

                if (score) {
                    let status = score > 80 ? 'HIGH' : score > 50 ? 'MODERATE' : 'LOW';
                    let color = score > 80 ? '#10b981' : score > 50 ? '#f59e0b' : '#ef4444';
                    setReadiness({ score, status, color, rhr: parsed.rhr, hrv: parsed.hrv });
                } else if (rhr) {
                    // Fallback to RHR presence
                    setReadiness({ score: '--', status: 'DATA SYNCED', color: '#3b82f6', rhr: parsed.rhr, hrv: parsed.hrv });
                }
            }
        } catch (e) { console.error(e); }
    }, []);

    // --- Real Data Calculation ---
    const [weeklyVolume, setWeeklyVolume] = useState('0h 0m');
    const [weeklyCount, setWeeklyCount] = useState(0);

    useEffect(() => {
        if (!activities) return;

        const now = new Date();
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const recent = activities.filter(a => new Date(a.start_date) >= oneWeekAgo);

        const totalSeconds = recent.reduce((sum, a) => sum + (Number(a.moving_time) || 0), 0);
        const hours = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);

        setWeeklyVolume(`${hours}h ${mins} m`);
        setWeeklyCount(recent.length);
    }, [activities]);

    const upcomingWorkout = null; // No plan engine yet

    return (
        <div className="max-w-md mx-auto space-y-8 pb-20"> {/* Mobile-first container */}

            {/* Header */}
            <header className="pt-4 px-4">
                <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase">
                    GOOD MORNING, <span className="text-primary">{profile?.name || 'ATHLETE'}</span>
                </h1>
                <p className="text-muted font-medium mt-1">
                    {readiness ? (
                        <span className="text-white flex items-center gap-2">
                            READINESS: <span style={{ color: readiness.color }} className="font-bold">{readiness.status}</span>
                        </span>
                    ) : (
                        <span>READINESS DATA MISSING <span className="text-xs bg-white/10 px-2 py-0.5 rounded ml-2">REQ. DEVICES</span></span>
                    )}
                </p>
            </header>

            {/* Readiness Ring Container */}
            <section className="relative flex justify-center py-4">
                {readiness ? (
                    <div className="relative w-64 h-64 flex items-center justify-center border-4 border-white/10 rounded-full">
                        {/* Animated Ring (Simulated with simple CSS for now) */}
                        <div className="absolute inset-0 rounded-full border-4 border-t-transparent animate-spin-slow" style={{ borderTopColor: readiness.color, opacity: 0.3 }}></div>

                        <div className="text-center z-10">
                            <div className="text-6xl font-black italic tracking-tighter text-white" style={{ color: readiness.color }}>
                                {readiness.score || '--'}
                            </div>
                            <div className="text-xs font-bold tracking-widest text-muted uppercase mt-2">
                                Sleep Score
                            </div>
                            {readiness.rhr && (
                                <div className="text-sm font-mono text-gray-500 mt-2">
                                    RHR: <span className="text-white">{readiness.rhr}</span>
                                    {readiness.hrv && <span className="ml-2">HRV: <span className="text-white">{readiness.hrv}</span></span>}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="relative w-64 h-64 flex items-center justify-center border-4 border-dashed border-white/10 rounded-full opacity-50 grayscale">
                        <div className="text-center z-10">
                            <div className="text-4xl font-black italic tracking-tighter text-muted">
                                NO DATA
                            </div>
                            <div className="text-xs font-bold tracking-widest text-muted uppercase mt-2">
                                Sync Health
                            </div>
                        </div>
                    </div>
                )}
            </section>

            {/* Daily Task Card */}
            <section className="px-4">
                <div className="bg-surface border-l-4 border-l-gray-600 rounded-r-xl p-5 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-50">
                        <Activity className="w-12 h-12 text-surface fill-gray-600" />
                    </div>

                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">
                        Today's Mission
                    </h3>

                    {upcomingWorkout ? (
                        <>
                            <h2 className="text-xl font-bold text-white mb-2 pr-8">
                                {upcomingWorkout.title}
                            </h2>
                            <button className="mt-4 w-full bg-primary/10 hover:bg-primary/20 text-primary font-bold py-3 rounded-lg uppercase tracking-wide transition-colors flex items-center justify-center gap-2">
                                <Play className="w-4 h-4 fill-current" />
                                Start Simulation
                            </button>
                        </>
                    ) : (
                        <div>
                            <h2 className="text-xl font-bold text-white mb-2 pr-8">
                                No Scheduled Workout
                            </h2>
                            <p className="text-sm text-gray-400">
                                Enjoy your recovery or add a workout manually.
                            </p>
                            <button className="mt-4 w-full bg-white/5 hover:bg-white/10 text-white font-bold py-3 rounded-lg uppercase tracking-wide transition-colors">
                                Browse Workouts
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Sync & Accounts */}
            <section className="px-4">
                <h3 className="text-xs font-bold text-muted uppercase tracking-widest mb-3">
                    Connected Services
                </h3>
                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => window.location.href = `${API_BASE_URL}/auth/strava/login`}
                        className="bg-[#FC4C02]/10 hover:bg-[#FC4C02]/20 border border-[#FC4C02]/20 p-4 rounded-xl flex flex-col items-center gap-2 transition-colors"
                    >
                        <img src="https://svgs.svgcdn.com/simple-icons/strava.svg" className="w-6 h-6 invert" alt="Strava" />
                        <span className="text-xs font-bold text-[#FC4C02]">Connect Strava</span>
                    </button>

                    {/* Garmin Button - Opens Modal */}
                    <button
                        onClick={() => setShowGarminModal(true)}
                        className="bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 p-4 rounded-xl flex flex-col items-center gap-2 transition-colors"
                    >
                        <Activity className="w-6 h-6 text-blue-500" />
                        <span className="text-xs font-bold text-blue-500">Sync Garmin</span>
                    </button>
                </div>

                {/* Clear Cache Button */}
                <button
                    onClick={() => {
                        // Clear cached activity data
                        localStorage.removeItem('garmin_activities');
                        localStorage.removeItem('tri-trainer-activities');
                        // Reload page to trigger fresh fetch
                        window.location.reload();
                    }}
                    className="mt-4 w-full bg-white/5 hover:bg-white/10 border border-white/10 p-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                    <RefreshCw className="w-4 h-4 text-white" />
                    <span className="text-xs font-bold text-white">Clear Cache & Refresh Data</span>
                </button>
            </section>

            {/* Modals */}
            <GarminLoginModal
                isOpen={showGarminModal}
                onClose={() => setShowGarminModal(false)}
                onSyncComplete={(newActs) => {
                    // MERGE to AppContext so Volume works
                    const acts = newActs.map(a => {
                        // Normalize activity type
                        let type = 'Other';
                        const typeKey = a.activityType.typeKey || '';

                        if (typeKey.includes('running')) {
                            type = 'Run';
                        } else if (typeKey.includes('cycling') || typeKey.includes('virtual_ride') || typeKey.includes('indoor_cycling')) {
                            type = 'Ride';
                        } else if (typeKey.includes('swimming')) {
                            type = 'Swim';
                        } else if (typeKey.includes('strength') || typeKey.includes('training')) {
                            type = 'Strength';
                        }

                        return {
                            id: String(a.activityId),
                            name: a.activityName,
                            type: type,
                            start_date: a.startTimeLocal,
                            moving_time: a.duration,
                            distance: a.distance,
                            source: 'garmin'
                        };
                    });

                    setActivities(prev => {
                        const existingIds = new Set(prev.map(p => p.id));
                        const uniqueNew = acts.filter(a => !existingIds.has(a.id));
                        return [...uniqueNew, ...prev].sort((a, b) => new Date(b.start_date) - new Date(a.start_date));
                    });

                    // Reload to update Readiness ring
                    window.location.reload();
                }}
            />


            {/* Quick Metrics Strip */}
            <section className="px-4">
                <h3 className="text-xs font-bold text-muted uppercase tracking-widest mb-3">
                    At a Glance
                </h3>
                <div className="flex gap-4 overflow-x-auto pb-4 snap-x no-scrollbar">

                    {/* Weekly Volume */}
                    <div className="snap-center bg-surface w-40 p-4 rounded-xl border border-white/5 flex-shrink-0">
                        <div className="text-xs text-muted mb-1">7-Day Volume</div>
                        <div className="text-2xl font-bold text-white">{weeklyVolume}</div>
                        <div className="text-xs text-primary mt-1 flex items-center">
                            <Activity className="w-3 h-3 mr-1" /> {weeklyCount} sessions
                        </div>
                    </div>

                    {/* RHR Card (Real Data) */}
                    <div className="snap-center bg-surface w-32 p-4 rounded-xl border border-white/5 flex-shrink-0">
                        <div className="text-xs text-muted mb-1">RHR</div>
                        <div className="text-2xl font-bold text-white">
                            {(() => {
                                try {
                                    const s = JSON.parse(localStorage.getItem('garmin_stats_today'));
                                    return s?.rhr || '--';
                                } catch { return '--'; }
                            })()}
                            <span className="text-xs text-muted ml-1">bpm</span>
                        </div>
                        <div className="text-xs text-muted mt-1">Resting Heart Rate</div>
                    </div>

                    {/* Sleep Card (Real Data) */}
                    <div className="snap-center bg-surface w-32 p-4 rounded-xl border border-white/5 flex-shrink-0">
                        <div className="text-xs text-muted mb-1">Sleep</div>
                        <div className="text-2xl font-bold text-white">
                            {(() => {
                                try {
                                    const s = JSON.parse(localStorage.getItem('garmin_stats_today'));
                                    if (s?.sleepSeconds) {
                                        const h = Math.floor(s.sleepSeconds / 3600);
                                        return `${h} h`;
                                    }
                                    return '--';
                                } catch { return '--'; }
                            })()}
                        </div>
                        <div className="text-xs text-muted mt-1">
                            {(() => {
                                try {
                                    const s = JSON.parse(localStorage.getItem('garmin_stats_today'));
                                    return s?.sleepScore ? `Score: ${s.sleepScore} ` : 'No Score';
                                } catch { return 'No Data'; }
                            })()}
                        </div>
                    </div>
                </div>
            </section >
        </div >
    );
}
