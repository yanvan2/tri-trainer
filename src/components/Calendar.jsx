import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { API_BASE_URL } from '../config';
import { X, Calendar as CalendarIcon, Clock, TrendingUp, Zap, Heart, MapPin, Play } from 'lucide-react';

// Helper to get week start date
const getWeekStart = (d) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(date.setDate(diff));
};

// Workout Detail Modal Component
function WorkoutDetailModal({ activity, onClose }) {
    if (!activity) return null;

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        return h > 0 ? `${h}h ${m} m` : `${m} m`;
    };

    const formatPaceOrSpeed = (distance, time, type) => {
        if (!distance || !time) return '--';

        // Swimming: pace per 100m
        if (type === 'Swim') {
            const paceSeconds = (time / (distance / 100));
            const mins = Math.floor(paceSeconds / 60);
            const secs = Math.floor(paceSeconds % 60);
            return `${mins}:${secs.toString().padStart(2, '0')} /100m`;
        }

        // Cycling: speed in kph
        if (type === 'Ride') {
            const kph = (distance / 1000) / (time / 3600);
            return `${kph.toFixed(1)} kph`;
        }

        // Running: pace per km
        const paceSeconds = (time / (distance / 1000));
        const mins = Math.floor(paceSeconds / 60);
        const secs = Math.floor(paceSeconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')} /km`;
    };

    const getPaceLabel = (type) => {
        if (type === 'Swim') return 'Avg Pace';
        if (type === 'Ride') return 'Avg Speed';
        return 'Avg Pace';
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-surface border border-white/10 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="sticky top-0 bg-surface border-b border-white/10 p-6 flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${activity.source === 'Garmin' ? 'bg-blue-500/20 text-blue-500' : 'bg-[#FC4C02]/20 text-[#FC4C02]'
                                }`}>
                                {activity.source}
                            </span>
                            <span className={`px-2 py-1 rounded text-xs font-bold ${activity.type === 'Run' ? 'bg-primary/20 text-primary' :
                                activity.type === 'Ride' ? 'bg-secondary/20 text-secondary' :
                                    'bg-accent/20 text-accent'
                                }`}>
                                {activity.type}
                            </span>
                        </div>
                        <h2 className="text-2xl font-bold text-white">{activity.name}</h2>
                        <p className="text-sm text-muted mt-1 flex items-center gap-1">
                            <CalendarIcon className="w-3 h-3" />
                            {formatDate(activity.start_date)}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition"
                    >
                        <X className="w-5 h-5 text-white" />
                    </button>
                </div>

                {/* Stats Grid */}
                <div className="p-6 space-y-6">
                    {/* Show stats only for actual workouts */}
                    {!activity.isSuggested && (
                        <>
                            {/* Primary Stats */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                <div className="bg-black/40 p-4 rounded-xl">
                                    <div className="text-xs text-muted mb-1">Distance</div>
                                    <div className="text-3xl font-bold text-white">
                                        {(activity.distance / 1000).toFixed(2)}
                                        <span className="text-sm text-muted ml-1">km</span>
                                    </div>
                                </div>
                                <div className="bg-black/40 p-4 rounded-xl">
                                    <div className="text-xs text-muted mb-1 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        Duration
                                    </div>
                                    <div className="text-3xl font-bold text-white">
                                        {formatTime(activity.moving_time)}
                                    </div>
                                </div>
                                <div className="bg-black/40 p-4 rounded-xl">
                                    <div className="text-xs text-muted mb-1">{getPaceLabel(activity.type)}</div>
                                    <div className="text-3xl font-bold text-white">
                                        {formatPaceOrSpeed(activity.distance, activity.moving_time, activity.type)}
                                    </div>
                                </div>
                            </div>

                            {/* Secondary Stats */}
                            <div className="grid grid-cols-2 gap-4">
                                {activity.total_elevation_gain > 0 && (
                                    <div className="bg-black/40 p-4 rounded-xl">
                                        <div className="text-xs text-muted mb-1 flex items-center gap-1">
                                            <TrendingUp className="w-3 h-3" />
                                            Elevation Gain
                                        </div>
                                        <div className="text-2xl font-bold text-white">
                                            {Math.round(activity.total_elevation_gain)}
                                            <span className="text-sm text-muted ml-1">m</span>
                                        </div>
                                    </div>
                                )}
                                {activity.average_heartrate && (
                                    <div className="bg-black/40 p-4 rounded-xl">
                                        <div className="text-xs text-muted mb-1 flex items-center gap-1">
                                            <Heart className="w-3 h-3" />
                                            Avg Heart Rate
                                        </div>
                                        <div className="text-2xl font-bold text-white">
                                            {activity.average_heartrate}
                                            <span className="text-sm text-muted ml-1">bpm</span>
                                        </div>
                                    </div>
                                )}
                                {activity.average_watts && activity.average_watts > 0 && (
                                    <div className="bg-black/40 p-4 rounded-xl">
                                        <div className="text-xs text-muted mb-1 flex items-center gap-1">
                                            <Zap className="w-3 h-3" />
                                            Avg Power
                                        </div>
                                        <div className="text-2xl font-bold text-white">
                                            {Math.round(activity.average_watts)}
                                            <span className="text-sm text-muted ml-1">W</span>
                                        </div>
                                    </div>
                                )}
                                {activity.suffer_score > 0 && (
                                    <div className="bg-black/40 p-4 rounded-xl">
                                        <div className="text-xs text-muted mb-1">Suffer Score</div>
                                        <div className="text-2xl font-bold text-white">
                                            {activity.suffer_score}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {/* Show duration for suggested workouts */}
                    {activity.isSuggested && activity.duration && (
                        <div className="bg-black/40 p-4 rounded-xl">
                            <div className="text-xs text-muted mb-1 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Planned Duration
                            </div>
                            <div className="text-3xl font-bold text-white">
                                {activity.duration}
                            </div>
                        </div>
                    )}

                    {/* Workout Description/Breakdown */}
                    {activity.description && (
                        <div className="bg-black/40 p-4 rounded-xl">
                            <div className="text-xs text-muted mb-2 font-bold uppercase">
                                {activity.isSuggested ? 'Workout Breakdown' : 'Description'}
                            </div>
                            <div className="text-sm text-white whitespace-pre-line">{activity.description}</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function Calendar() {
    const { activities } = useApp();
    const [selectedActivity, setSelectedActivity] = useState(null);
    const [generating, setGenerating] = useState(false);
    const [weeklyPlan, setWeeklyPlan] = useState(() => {
        const saved = localStorage.getItem('weekly_plan');
        return saved ? JSON.parse(saved) : [];
    });

    // Generate Weekly Plan via AI
    const generatePlan = async () => {
        setGenerating(true);
        try {
            const response = await fetch(`${API_BASE_URL}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: `Generate a 7-day training plan for the upcoming week based on my recent activity and goals. Return a JSON object where 'cardType' is 'weekly_plan' and 'data' contains a 'workouts' array. Each workout must have: day (e.g. 'Mon'), type (Swim/Bike/Run), title, duration (e.g. '60m'), and description (a detailed workout breakdown).

For SWIM workouts, use pace per 100m format:
Example: "Warmup: 200m easy @ 2:30/100m
Main Set: 5x500m @ 2:00/100m with 60s rest
Cooldown: 200m easy @ 2:30/100m"

For BIKE workouts, use watts and zones:
Example: "Warmup: 10min @ 150W (Zone 2)
Main Set: 4x8min @ 250W (Zone 4) with 3min @ 120W recovery
Cooldown: 10min @ 130W (Zone 1)"

For RUN workouts, use pace per km:
Example: "Warmup: 10min easy @ 6:00/km
Main Set: 6x1km @ 4:30/km with 90s jog recovery
Cooldown: 10min easy @ 6:00/km"

Make the workouts progressive and appropriate for 70.3 triathlon training.`,
                    context: {
                        recentWorkouts: activities.slice(0, 10),
                        goals: { type: '70.3', date: '2024-09-15' }
                    }
                })
            });
            const data = await response.json();

            if (data.cardType === 'weekly_plan' && data.data?.workouts) {
                setWeeklyPlan(data.data.workouts);
                localStorage.setItem('weekly_plan', JSON.stringify(data.data.workouts));
            }
        } catch (error) {
            console.error("Plan Gen Error:", error);
        } finally {
            setGenerating(false);
        }
    };

    // Group activities by date
    const activitiesByDate = activities.reduce((acc, act) => {
        // Fix for Safari/Android WebView which dislikes "YYYY-MM-DD HH:MM:SS"
        const safeDateStr = act.start_date.replace(' ', 'T');
        const dateKey = new Date(safeDateStr).toDateString();
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(act);
        return acc;
    }, {});

    const today = new Date();
    const weekStart = getWeekStart(today);

    const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart);
        d.setDate(d.getDate() + i);
        return d;
    });

    return (
        <div className="max-w-7xl mx-auto pb-8 h-full flex flex-col relative">
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black italic tracking-tighter text-white">TRAINING LOG</h1>
                    <p className="text-muted text-sm mt-1">THIS WEEK'S SNAPSHOT</p>
                </div>
                <button
                    onClick={generatePlan}
                    disabled={generating}
                    className="bg-accent/10 hover:bg-accent/20 text-accent border border-accent/20 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2"
                >
                    <Play className="w-3 h-3" />
                    {generating ? 'Generating Plan...' : 'Generate AI Schedule'}
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                {days.map((day, idx) => {
                    const dateKey = day.toDateString();
                    const dayName = day.toLocaleDateString('en-US', { weekday: 'short' });

                    const actuals = activitiesByDate[dateKey] || [];
                    const suggested = weeklyPlan.find(w => w.day === dayName);

                    return (
                        <div key={idx} className="bg-surface border border-white/5 rounded-2xl p-4 min-h-[200px] flex flex-col relative group">
                            <span className="text-xs font-bold text-muted uppercase mb-2">
                                {day.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' })}
                            </span>

                            <div className="space-y-3">
                                {/* Actual Workouts */}
                                {actuals.map((act, i) => (
                                    <div
                                        key={`act-${i}`}
                                        className="bg-white/5 p-2 rounded-lg border-l-2 border-primary cursor-pointer hover:bg-white/10 transition-colors"
                                        onClick={() => setSelectedActivity(act)}
                                    >
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-[10px] uppercase font-bold text-primary">Actual</span>
                                        </div>
                                        <div className="text-xs font-bold text-white truncate">{act.name}</div>
                                        <div className="flex justify-between mt-1 text-[10px] text-gray-400">
                                            <span>{act.type}</span>
                                            <span>{Math.round(act.moving_time / 60)}m</span>
                                        </div>
                                    </div>
                                ))}

                                {/* Suggested Workout */}
                                {suggested && (
                                    <div
                                        className="p-2 rounded-lg border border-dashed border-white/20 bg-white/5 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                                        onClick={() => setSelectedActivity({
                                            name: suggested.title,
                                            type: suggested.type,
                                            description: suggested.description || 'No workout breakdown available yet.',
                                            duration: suggested.duration,
                                            source: 'AI Suggested',
                                            isSuggested: true
                                        })}
                                    >
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-[10px] uppercase font-bold text-accent">Suggested</span>
                                        </div>
                                        <div className="text-xs font-bold text-gray-200 truncate">{suggested.title}</div>
                                        <div className="flex justify-between mt-1 text-[10px] text-gray-500">
                                            <span>{suggested.type}</span>
                                            <span>{suggested.duration}</span>
                                        </div>
                                    </div>
                                )}

                                {!suggested && actuals.length === 0 && day > today && (
                                    <div className="text-xs text-center p-2 text-gray-600 border border-dashed border-white/5 rounded-lg">
                                        Rest Day
                                    </div>
                                )}
                            </div>

                            {/* Add Button for Manual/AI */}
                            <button className="absolute bottom-2 right-2 p-1.5 bg-primary/10 hover:bg-primary/20 rounded-lg text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                <Play className="w-3 h-3" />
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* Workout Detail Modal */}
            {selectedActivity && (
                <WorkoutDetailModal
                    activity={selectedActivity}
                    onClose={() => setSelectedActivity(null)}
                />
            )}
        </div>
    );
}
