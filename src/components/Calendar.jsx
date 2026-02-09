import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { API_BASE_URL } from '../config';
import { X, Calendar as CalendarIcon, Clock, TrendingUp, Zap, Heart, MapPin, Play, ChevronLeft, ChevronRight } from 'lucide-react';

// Helper to get week start date (Sunday)
const getWeekStart = (d) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day; // Sunday is 0, so subtract day to get to Sunday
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

    // State for navigation
    const [currentDate, setCurrentDate] = useState(new Date());

    const [weeklyPlan, setWeeklyPlan] = useState(() => {
        const saved = localStorage.getItem('weekly_plan');
        return saved ? JSON.parse(saved) : [];
    });

    // Helper: generating the grid for the current month view
    // Start from the first day of the month -> find the Monday before it (or it)
    // End at the last day -> find Sunday after it
    const getCalendarDays = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();

        // First day of the month
        const firstDay = new Date(year, month, 1);
        // Last day of the month
        const lastDay = new Date(year, month + 1, 0);

        // Start from the Sunday of the first week
        // day 0 = Sunday, 1 = Mon ...
        const startDayOfWeek = firstDay.getDay();
        const diffStart = -startDayOfWeek; // Go back to Sunday

        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() + diffStart);

        // End at the Sunday of the last week
        const endDayOfWeek = lastDay.getDay();
        const diffEnd = endDayOfWeek === 0 ? 0 : 7 - endDayOfWeek; // if Sun(0), add 0.

        const endDate = new Date(lastDay);
        endDate.setDate(endDate.getDate() + diffEnd);

        const days = [];
        let d = new Date(startDate);
        while (d <= endDate) {
            days.push(new Date(d));
            d.setDate(d.getDate() + 1);
        }
        return days;
    };

    const days = getCalendarDays(currentDate);

    // Helpers for navigation
    const nextMonth = () => {
        const next = new Date(currentDate);
        next.setMonth(next.getMonth() + 1);
        setCurrentDate(next);
    };

    const prevMonth = () => {
        const prev = new Date(currentDate);
        prev.setMonth(prev.getMonth() - 1);
        setCurrentDate(prev);
    };

    const goToToday = () => setCurrentDate(new Date());

    // Generate Weekly Plan via AI (Same logic)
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
        const safeDateStr = act.start_date.replace(' ', 'T');
        const dateKey = new Date(safeDateStr).toDateString();
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(act);
        return acc;
    }, {});

    const today = new Date();
    const isCurrentWeek = (d) => {
        const now = new Date();
        const start = getWeekStart(now);
        const end = new Date(start);
        end.setDate(end.getDate() + 6);
        return d >= start && d <= end;
    };

    return (
        <div className="max-w-7xl mx-auto pb-8 h-full flex flex-col relative px-4 md:px-0">
            {/* Header */}
            <header className="mb-6 flex flex-col md:flex-row justify-between items-end gap-4">
                <div>
                    <h1 className="text-3xl font-black italic tracking-tighter text-white">TRAINING LOG</h1>
                    <div className="flex items-center gap-4 mt-2">
                        <button onClick={prevMonth} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                            <ChevronLeft className="w-5 h-5" />
                            <span className="sr-only">Prev</span>
                        </button>
                        <h2 className="text-xl font-bold text-primary uppercase tracking-widest min-w-[200px] text-center">
                            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </h2>
                        <button onClick={nextMonth} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                            <ChevronRight className="w-5 h-5" />
                            <span className="sr-only">Next</span>
                        </button>
                        <button onClick={goToToday} className="text-xs font-bold text-muted hover:text-white transition-colors uppercase ml-2">
                            Today
                        </button>
                    </div>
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

            {/* Monthly Totals */}
            <div className="mb-6 bg-surface border border-white/5 rounded-2xl p-4">
                <h3 className="text-xs font-bold text-muted uppercase tracking-widest mb-3">Monthly Totals</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {(() => {
                        const monthActivities = activities.filter(a => {
                            const actDate = new Date(a.start_date.replace(' ', 'T'));
                            return actDate.getMonth() === currentDate.getMonth() &&
                                actDate.getFullYear() === currentDate.getFullYear();
                        });

                        const totalDistance = monthActivities.reduce((sum, a) => sum + (a.distance || 0), 0);
                        const totalTime = monthActivities.reduce((sum, a) => sum + (a.moving_time || 0), 0);
                        const swimCount = monthActivities.filter(a => a.type === 'Swim').length;
                        const bikeCount = monthActivities.filter(a => a.type === 'Ride').length;
                        const runCount = monthActivities.filter(a => a.type === 'Run').length;

                        const hours = Math.floor(totalTime / 3600);
                        const mins = Math.floor((totalTime % 3600) / 60);

                        return (
                            <>
                                <div className="bg-black/40 p-3 rounded-xl">
                                    <div className="text-xs text-muted mb-1">Total Distance</div>
                                    <div className="text-2xl font-bold text-white">
                                        {(totalDistance / 1000).toFixed(1)}
                                        <span className="text-sm text-muted ml-1">km</span>
                                    </div>
                                </div>
                                <div className="bg-black/40 p-3 rounded-xl">
                                    <div className="text-xs text-muted mb-1">Total Time</div>
                                    <div className="text-2xl font-bold text-white">
                                        {hours}h {mins}m
                                    </div>
                                </div>
                                <div className="bg-black/40 p-3 rounded-xl">
                                    <div className="text-xs text-muted mb-1">Workouts</div>
                                    <div className="text-sm font-bold text-white space-y-0.5">
                                        {swimCount > 0 && <div>🏊 {swimCount} Swim{swimCount > 1 ? 's' : ''}</div>}
                                        {bikeCount > 0 && <div>🚴 {bikeCount} Ride{bikeCount > 1 ? 's' : ''}</div>}
                                        {runCount > 0 && <div>🏃 {runCount} Run{runCount > 1 ? 's' : ''}</div>}
                                        {(() => {
                                            const strengthCount = monthActivities.filter(a => a.type === 'WeightTraining' || a.type === 'Strength').length;
                                            return strengthCount > 0 && <div>💪 {strengthCount} Strength</div>;
                                        })()}
                                        {monthActivities.length === 0 && <div className="text-gray-500">No workouts</div>}
                                    </div>
                                </div>
                                <div className="bg-black/40 p-3 rounded-xl">
                                    <div className="text-xs text-muted mb-1">Total Sessions</div>
                                    <div className="text-2xl font-bold text-white">
                                        {monthActivities.length}
                                    </div>
                                </div>
                            </>
                        );
                    })()}
                </div>
            </div>

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-4 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center text-xs font-bold text-muted uppercase">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-2 md:gap-4 auto-rows-fr">
                {days.map((day, idx) => {
                    const dateKey = day.toDateString();
                    const dayName = day.toLocaleDateString('en-US', { weekday: 'short' });
                    const isToday = day.toDateString() === today.toDateString();
                    const isCurrentMonth = day.getMonth() === currentDate.getMonth();

                    const actuals = activitiesByDate[dateKey] || [];

                    // Only show suggested if it's the current week (to allow matching AI plan to dates)
                    const showSuggested = isCurrentWeek(day);
                    const suggested = showSuggested ? weeklyPlan.find(w => w.day === dayName) : null;

                    return (
                        <div
                            key={idx}
                            className={`
                                relative border rounded-xl p-2 min-h-[120px] flex flex-col group transition-all
                                ${isCurrentMonth ? 'bg-surface border-white/5' : 'bg-surface/30 border-transparent opacity-50'}
                                ${isToday ? 'ring-1 ring-primary/50 bg-primary/5' : ''}
                            `}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-xs font-bold ${isToday ? 'text-primary' : 'text-muted'}`}>
                                    {day.getDate()}
                                </span>
                            </div>

                            <div className="space-y-1.5 overflow-y-auto max-h-[150px] custom-scrollbar">
                                {/* Actual Workouts */}
                                {actuals.map((act, i) => (
                                    <div
                                        key={`act-${i}`}
                                        className="bg-white/5 p-1.5 rounded border-l-2 border-primary cursor-pointer hover:bg-white/10 transition-colors"
                                        onClick={(e) => { e.stopPropagation(); setSelectedActivity(act); }}
                                    >
                                        <div className="text-[10px] font-bold text-white truncate">{act.name}</div>
                                    </div>
                                ))}

                                {/* Suggested Workout (Only for current week) */}
                                {suggested && suggested.title && (
                                    <div
                                        className="p-1.5 rounded border border-dashed border-white/20 bg-white/5 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedActivity({
                                                name: suggested.title,
                                                type: suggested.type,
                                                description: suggested.description || 'No workout breakdown available yet.',
                                                duration: suggested.duration,
                                                source: 'AI Suggested',
                                                isSuggested: true
                                            });
                                        }}
                                    >
                                        <div className="text-[10px] font-bold text-gray-300 truncate">{suggested.title}</div>
                                        <div className="text-[9px] text-accent mt-0.5">Suggested</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
            {selectedActivity && (
                <WorkoutDetailModal
                    activity={selectedActivity}
                    onClose={() => setSelectedActivity(null)}
                />
            )}
        </div>
    );
}
