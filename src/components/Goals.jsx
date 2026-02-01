import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ProgressRing } from './ProgressRing';
import { Target, Clock, MapPin, Save, Edit2, ChevronDown } from 'lucide-react';
import Heatmap from './Heatmap';

export default function Goals() {
    const { activities, goals, setGoals, goalConfig, setGoalConfig } = useApp();
    const [isEditing, setIsEditing] = useState(false);

    // Destructure for easier usage, but update via setGoalConfig
    const { discipline, triMode, goalType } = goalConfig;

    // New local state managers for inputs (so we don't spam context on every keystroke/change if we wanted)
    // For now, direct context update is fine for these selectors.

    // Distances Config (in km)
    const TRI_DISTANCES = {
        sprint: { swim: 0.75, bike: 20, run: 5 },
        olympic: { swim: 1.5, bike: 40, run: 10 },
        half: { swim: 1.9, bike: 90, run: 21.1 },
        full: { swim: 3.8, bike: 180, run: 42.2 }
    };

    // Auto-update goals when mode changes
    useEffect(() => {
        if (discipline === 'triathlon') {
            const dists = TRI_DISTANCES[triMode] || TRI_DISTANCES.olympic;
            const totalDist = dists.swim + dists.bike + dists.run;
            setGoals(prev => ({ ...prev, weeklyDistance: totalDist }));
        }
    }, [discipline, triMode, setGoals]);

    const currentDistance = activities.reduce((acc, curr) => acc + (parseFloat(curr.distance) || 0), 0);
    const currentTime = activities.reduce((acc, curr) => acc + (parseFloat(curr.duration) || 0), 0);

    const calculateProgress = (current, target) => {
        if (!target || target === 0) return 0;
        return Math.min(100, (current / target) * 100);
    };

    const handleUpdateConfig = (key, value) => {
        setGoalConfig(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="max-w-md mx-auto pb-20 md:max-w-4xl">
            {/* Heatmap Section */}
            <div className="mb-8">
                <Heatmap
                    current={currentDistance}
                    target={goals.weeklyDistance}
                    mode={discipline === 'triathlon' ? triMode : discipline}
                />
            </div>

            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-text">My Targets</h1>
                <button
                    onClick={() => setIsEditing(!isEditing)}
                    className={`p-2 rounded-xl transition-all ${isEditing ? 'text-primary bg-primary/10' : 'text-muted hover:bg-white/5'
                        }`}
                >
                    {isEditing ? <Save className="w-6 h-6" /> : <Edit2 className="w-6 h-6" />}
                </button>
            </div>

            {isEditing && (
                <div className="bg-surface border border-white/5 rounded-2xl p-4 mb-6 space-y-4 animate-in slide-in-from-top-4 fade-in duration-300">
                    {/* Discipline Selector */}
                    <div>
                        <label className="text-sm text-muted mb-1 block">Discipline</label>
                        <div className="relative">
                            <select
                                value={discipline}
                                onChange={(e) => handleUpdateConfig('discipline', e.target.value)}
                                className="w-full bg-background border border-white/10 rounded-xl p-3 appearance-none text-text focus:border-primary focus:outline-none"
                            >
                                <option value="triathlon">Triathlon</option>
                                <option value="run">Running</option>
                                <option value="bike">Cycling</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-3.5 w-5 h-5 text-muted pointer-events-none" />
                        </div>
                    </div>

                    {/* Triathlon Mode Selector */}
                    {discipline === 'triathlon' && (
                        <div>
                            <label className="text-sm text-muted mb-1 block">Distance</label>
                            <div className="relative">
                                <select
                                    value={triMode}
                                    onChange={(e) => handleUpdateConfig('triMode', e.target.value)}
                                    className="w-full bg-background border border-white/10 rounded-xl p-3 appearance-none text-text focus:border-primary focus:outline-none"
                                >
                                    <option value="sprint">Sprint (750m/20km/5km)</option>
                                    <option value="olympic">Olympic (1.5km/40km/10km)</option>
                                    <option value="half">Half Ironman (70.3)</option>
                                    <option value="full">Ironman (140.6)</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-3.5 w-5 h-5 text-muted pointer-events-none" />
                            </div>
                        </div>
                    )}

                    {/* Goal Type Selector */}
                    <div>
                        <label className="text-sm text-muted mb-1 block">Goal</label>
                        <div className="relative">
                            <select
                                value={goalType}
                                onChange={(e) => handleUpdateConfig('goalType', e.target.value)}
                                className="w-full bg-background border border-white/10 rounded-xl p-3 appearance-none text-text focus:border-primary focus:outline-none"
                            >
                                <option value="maintain">Maintain Fitness</option>
                                <option value="improve_time">Improve Time</option>
                                <option value="increase_dist">Increase Distance</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-3.5 w-5 h-5 text-muted pointer-events-none" />
                        </div>
                    </div>
                </div>
            )}

            {/* Main Rings Display - Mobile optimized stack */}
            <div className="grid grid-cols-1 gap-6">
                {/* Distance Card */}
                <div className="bg-surface/50 backdrop-blur-md border border-white/5 rounded-3xl p-6 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-medium text-muted flex items-center gap-2 mb-1">
                            <MapPin className="w-4 h-4 text-cyan-400" />
                            Distance
                        </h3>
                        <div className="text-3xl font-bold text-text">
                            {currentDistance.toFixed(1)} <span className="text-lg text-muted font-normal">/ {goals.weeklyDistance} km</span>
                        </div>
                    </div>
                    <div className="scale-75 origin-right">
                        <ProgressRing
                            radius={60}
                            stroke={8}
                            progress={calculateProgress(currentDistance, goals.weeklyDistance)}
                            color="#06b6d4"
                        />
                    </div>
                </div>

                {/* Time Card */}
                <div className="bg-surface/50 backdrop-blur-md border border-white/5 rounded-3xl p-6 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-medium text-muted flex items-center gap-2 mb-1">
                            <Clock className="w-4 h-4 text-orange-400" />
                            Time
                        </h3>
                        <div className="text-3xl font-bold text-text">
                            {Math.floor(currentTime / 60)}h <span className="text-lg text-muted font-normal">/ {goals.weeklyTime && Math.floor(goals.weeklyTime / 60)}h</span>
                        </div>
                    </div>
                    <div className="scale-75 origin-right">
                        <ProgressRing
                            radius={60}
                            stroke={8}
                            progress={calculateProgress(currentTime, goals.weeklyTime)}
                            color="#f97316"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
