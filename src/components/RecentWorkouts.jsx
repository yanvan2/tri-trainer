import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';
import { Activity, Calendar, Clock, MapPin, ArrowRight, TrendingUp, Heart, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function RecentWorkouts() {
    const { activities, setActivities } = useApp();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        // Load Garmin stats
        try {
            const garminStats = localStorage.getItem('garmin_stats');
            if (garminStats) setStats(JSON.parse(garminStats));
        } catch (e) {
            console.error(e);
        }

        // Only fetch if we don't have activities or force refresh is needed
        const fetchActivities = async () => {
            let allActivities = [];
            let stravaError = null;

            // 1. Load Garmin Data (Local)
            const garminData = localStorage.getItem('garmin_activities');
            if (garminData) {
                try {
                    const parsed = JSON.parse(garminData);
                    const mappedGarmin = parsed.map(a => ({
                        id: `garmin-${a.activityId}`,
                        name: a.activityName,
                        type: a.activityType.typeKey === 'running' ? 'Run' :
                            a.activityType.typeKey === 'cycling' ? 'Ride' :
                                a.activityType.typeKey === 'swimming' ? 'Swim' : 'Other',
                        start_date: a.startTimeLocal,
                        moving_time: a.duration,
                        distance: a.distance,
                        total_elevation_gain: a.elevationGain || 0,
                        source: 'Garmin',
                        max_watts: a.maxPower || 0,
                        suffer_score: 0
                    }));
                    allActivities = [...allActivities, ...mappedGarmin];
                } catch (e) {
                    console.error("Failed to parse Garmin data", e);
                }
            }

            // 2. Fetch Strava Data (if token exists)
            const token = localStorage.getItem('strava_access_token');
            if (token) {
                try {
                    const response = await fetch(`${API_BASE_URL}/api/activities`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });

                    if (response.ok) {
                        const stravaData = await response.json();
                        const mappedStrava = stravaData.map(a => ({
                            ...a,
                            source: 'Strava',
                            max_watts: a.max_watts || 0
                        }));
                        allActivities = [...allActivities, ...mappedStrava];
                    } else if (response.status === 401) {
                        console.warn("Strava Token Invalid/Expired. Clearing.");
                        localStorage.removeItem('strava_access_token');
                        stravaError = "Strava Session Expired. Please Reconnect.";
                    } else {
                        console.warn("Strava fetch failed", response.status);
                        stravaError = "Strava Sync Issue";
                    }
                } catch (err) {
                    console.error("Strava error:", err);
                    stravaError = "Could not sync Strava";
                }
            }

            // 3. Deduplicate activities (same time + similar distance = duplicate)
            // Prefer Strava over Garmin for duplicates (more detailed data)
            const deduplicatedActivities = [];
            const seen = new Map();

            allActivities.forEach(activity => {
                const startTime = new Date(activity.start_date).getTime();
                const distance = activity.distance || 0;

                // Create a key based on rounded time (1 minute tolerance) and distance (100m tolerance)
                const timeKey = Math.floor(startTime / 60000); // Round to minute
                const distanceKey = Math.floor(distance / 100); // Round to 100m
                const key = `${timeKey}-${distanceKey}`;

                const existing = seen.get(key);
                if (!existing) {
                    // First time seeing this activity
                    seen.set(key, activity);
                    deduplicatedActivities.push(activity);
                } else {
                    // Duplicate found - prefer Strava over Garmin
                    if (activity.source === 'Strava' && existing.source === 'Garmin') {
                        // Replace Garmin with Strava
                        const index = deduplicatedActivities.indexOf(existing);
                        deduplicatedActivities[index] = activity;
                        seen.set(key, activity);
                    }
                    // If existing is Strava and new is Garmin, skip the new one
                    // If both are same source, skip the new one
                }
            });

            if (deduplicatedActivities.length === 0 && !token && !garminData) {
                setError('No accounts connected. Connect Garmin or Strava in Dashboard.');
            } else if (deduplicatedActivities.length === 0 && stravaError) {
                setError(stravaError);
            } else {
                deduplicatedActivities.sort((a, b) => new Date(b.start_date) - new Date(a.start_date));
                setActivities(deduplicatedActivities);
                setError(null);
            }

            setLoading(false);
        };

        fetchActivities();
    }, [setActivities]);

    // Calculate 7-day training stats
    const trainingStats = React.useMemo(() => {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const last7Days = activities.filter(a => new Date(a.start_date) > sevenDaysAgo);

        const totalDistance = last7Days.reduce((sum, a) => sum + (a.distance || 0), 0);
        const totalTime = last7Days.reduce((sum, a) => sum + (a.moving_time || a.duration || 0), 0);

        return {
            count: last7Days.length,
            distance: (totalDistance / 1000).toFixed(1),
            time: Math.floor(totalTime / 3600),
            avgDistance: last7Days.length > 0 ? (totalDistance / 1000 / last7Days.length).toFixed(1) : 0
        };
    }, [activities]);

    // Helper to format duration
    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        return h > 0 ? `${h}h ${m}m` : `${m}m`;
    };

    // Helper to format date
    const formatDate = (dateString) => {
        // Fix for Safari/Android WebView which dislikes "YYYY-MM-DD HH:MM:SS"
        const safeDate = dateString.replace(' ', 'T');
        return new Date(safeDate).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) return (
        <div className="flex items-center justify-center h-full text-accent animate-pulse">
            Loading Activity Data...
        </div>
    );

    if (error) return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="bg-red-500/10 p-4 rounded-full mb-4">
                <Activity className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Sync Error</h3>
            <p className="text-muted mb-6 max-w-xs">{error}</p>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto pb-20 space-y-6">
            {/* 7-Day Health Metrics */}
            {stats && (
                <div className="bg-surface border border-white/10 p-6 rounded-2xl">
                    <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <Heart className="w-5 h-5 text-accent" />
                        7-Day Health Metrics
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-black/40 p-4 rounded-xl">
                            <div className="text-xs text-muted mb-1">Avg RHR</div>
                            <div className="text-2xl font-bold text-white">
                                {stats.rhr || '--'}
                                <span className="text-xs text-muted ml-1">bpm</span>
                            </div>
                        </div>
                        <div className="bg-black/40 p-4 rounded-xl">
                            <div className="text-xs text-muted mb-1">Avg HRV</div>
                            <div className="text-2xl font-bold text-white">
                                {stats.hrv || '--'}
                                <span className="text-xs text-muted ml-1">ms</span>
                            </div>
                        </div>
                        <div className="bg-black/40 p-4 rounded-xl">
                            <div className="text-xs text-muted mb-1">Sleep Score</div>
                            <div className="text-2xl font-bold text-white">
                                {stats.sleepScore || '--'}
                            </div>
                        </div>
                        <div className="bg-black/40 p-4 rounded-xl">
                            <div className="text-xs text-muted mb-1">Sleep</div>
                            <div className="text-2xl font-bold text-white">
                                {stats.sleepSeconds ? `${Math.floor(stats.sleepSeconds / 3600)}h ${Math.floor((stats.sleepSeconds % 3600) / 60)}m` : '--'}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 7-Day Training Statistics */}
            <div className="bg-surface border border-white/10 p-6 rounded-2xl">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-secondary" />
                    7-Day Training Statistics
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-black/40 p-4 rounded-xl">
                        <div className="text-xs text-muted mb-1">Activities</div>
                        <div className="text-3xl font-bold text-white">{trainingStats.count}</div>
                    </div>
                    <div className="bg-black/40 p-4 rounded-xl">
                        <div className="text-xs text-muted mb-1">Total Distance</div>
                        <div className="text-3xl font-bold text-white">{trainingStats.distance}</div>
                        <div className="text-xs text-muted">km</div>
                    </div>
                    <div className="bg-black/40 p-4 rounded-xl">
                        <div className="text-xs text-muted mb-1">Total Time</div>
                        <div className="text-3xl font-bold text-white">{trainingStats.time}</div>
                        <div className="text-xs text-muted">hours</div>
                    </div>
                    <div className="bg-black/40 p-4 rounded-xl">
                        <div className="text-xs text-muted mb-1">Avg Distance</div>
                        <div className="text-3xl font-bold text-white">{trainingStats.avgDistance}</div>
                        <div className="text-xs text-muted">km/session</div>
                    </div>
                </div>
            </div>

            {/* Activity List Header */}
            <header className="mb-8">
                <h1 className="text-3xl font-black italic tracking-tighter text-white">RECENT MISSIONS</h1>
                <p className="text-muted mt-1 text-sm font-mono">LAST 7 DAYS ACTIVITY LOG</p>
            </header>

            <div className="space-y-4">
                {activities.length === 0 && (
                    <div className="text-center text-muted py-10">No activities found in the last 7 days.</div>
                )}

                {activities.map((activity) => (
                    <div key={activity.id} className="bg-surface border border-white/5 hover:border-primary/50 transition-colors p-5 rounded-2xl group relative overflow-hidden">

                        <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-4">
                                {/* Type Icon */}
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center relative
                                    ${activity.type === 'Run' ? 'bg-primary/20 text-primary' :
                                        activity.type === 'Ride' ? 'bg-secondary/20 text-secondary' :
                                            activity.type === 'Swim' ? 'bg-accent/20 text-accent' : 'bg-white/10 text-white'}
                                `}>
                                    <Activity className="w-6 h-6" />
                                    {/* Source Badge */}
                                    <div className={`absolute -top-2 -left-2 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold border border-black ${activity.source === 'Garmin' ? 'bg-blue-500 text-white' : 'bg-[#FC4C02] text-white'}`}>
                                        {activity.source === 'Garmin' ? 'G' : 'S'}
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-white text-lg">{activity.name}</h3>
                                        {activity.suffer_score > 50 && (
                                            <span className="text-[10px] bg-red-500/20 text-red-500 px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                                                Hard
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-muted">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" /> {formatDate(activity.start_date)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" /> {formatTime(activity.moving_time)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="text-2xl font-black text-white italic tracking-tight">
                                    {(activity.distance / 1000).toFixed(2)} <span className="text-sm font-sans text-muted font-normal not-italic">km</span>
                                </div>
                                <div className="text-xs text-muted flex items-center justify-end gap-1">
                                    <TrendingUp className="w-3 h-3" />
                                    {activity.total_elevation_gain}m gain
                                </div>
                            </div>
                        </div>

                        {/* Background Decoration */}
                        <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-white/5 to-transparent skew-x-12 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                ))}
            </div>
        </div>
    );
}
