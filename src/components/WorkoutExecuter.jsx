import React, { useState, useEffect } from 'react';
import { Play, Watch, Footprints, Droplets, Zap, ChevronRight, CheckCircle, Plus, Trash2, Square, CheckSquare } from 'lucide-react';

/* Workout Templates - Intensity is defined as % of FTP or LT Pace */
const WORKOUT_TEMPLATES = {
    HIGH: [
        {
            id: 'high1',
            title: "The Threshold Destroyer",
            subtitle: "Bike/Run Brick Session",
            duration: "2h 15m",
            tss: 145,
            steps: [
                { type: 'bike', label: 'Warm Up', duration: '20m', intensity: 0.65, detailSuffix: '(Z2)' },
                { type: 'bike', label: 'Main Set', duration: '4x8m', intensity: 1.0, detailSuffix: '(FTP) / 2m Rest' },
                { type: 'run', label: 'T-Run', duration: '5km', intensity: 1.0, detailSuffix: '(LT Pace)' },
                { type: 'bike', label: 'Cool Down', duration: '10m', intensity: 0.55, detailSuffix: 'Easy Spin' },
            ]
        },
        {
            id: 'high2',
            title: "VO2 Max Sprints",
            subtitle: "Interval Intensity",
            duration: "1h 10m",
            tss: 95,
            steps: [
                { type: 'bike', label: 'Warm Up', duration: '15m', intensity: 0.6, detailSuffix: 'Gradual ramp' },
                { type: 'bike', label: 'VO2 Max Intervals', duration: '6x3m', intensity: 1.2, detailSuffix: 'VO2 Max' },
                { type: 'bike', label: 'Cool Down', duration: '15m', intensity: 0.5, detailSuffix: 'Very easy' },
            ]
        },
        {
            id: 'high3',
            title: "Power Endurance",
            subtitle: "Aerobic Strength",
            duration: "1h 45m",
            tss: 110,
            steps: [
                { type: 'bike', label: 'Warm Up', duration: '20m', intensity: 0.65, detailSuffix: 'Incl. bursts' },
                { type: 'bike', label: 'Steady State', duration: '3x20m', intensity: 0.85, detailSuffix: 'Sub-threshold' },
                { type: 'bike', label: 'Cool Down', duration: '15m', intensity: 0.55, detailSuffix: 'Spinning' },
            ]
        }
    ],
    MODERATE: [
        {
            id: 'mod1',
            title: "Sweet Spot Foundation",
            subtitle: "Aerobic Development",
            duration: "1h 30m",
            tss: 85,
            steps: [
                { type: 'bike', label: 'Warm Up', duration: '15m', intensity: 0.65, detailSuffix: 'Z1/Z2' },
                { type: 'bike', label: 'Sweet Spot', duration: '2x20m', intensity: 0.9, detailSuffix: 'Sweet Spot' },
                { type: 'bike', label: 'Cool Down', duration: '15m', intensity: 0.55, detailSuffix: 'Spinning' },
            ]
        },
        {
            id: 'mod2',
            title: "Technical Drills",
            subtitle: "Efficiency Focus",
            duration: "1h 00m",
            tss: 45,
            steps: [
                { type: 'bike', label: 'Warm Up', duration: '10m', intensity: 0.55, detailSuffix: 'Easy' },
                { type: 'bike', label: 'Single Leg Drills', duration: '30m', intensity: 0.7, detailSuffix: 'Alt. legs every 1min' },
                { type: 'bike', label: 'Cool Down', duration: '10m', intensity: 0.5, detailSuffix: 'Easy' },
            ]
        },
        {
            id: 'mod3',
            title: "Tempo Run",
            subtitle: "Pacing Precision",
            duration: "50m",
            tss: 65,
            steps: [
                { type: 'run', label: 'Warm Up', duration: '15m', intensity: 0.8, detailSuffix: 'Easy jog' },
                { type: 'run', label: 'Tempo', duration: '25m', intensity: 0.95, detailSuffix: 'Mod. Hard' },
                { type: 'run', label: 'Cool Down', duration: '10m', intensity: 0.75, detailSuffix: 'Walk/Jog' },
            ]
        }
    ],
    RECOVERY: [
        {
            id: 'low1',
            title: "Recovery Flow",
            subtitle: "Active Recovery",
            duration: "45m",
            tss: 25,
            steps: [
                { type: 'rest', label: 'Deep Breathing', duration: '5m', intensity: 0, detailSuffix: 'Focus on core' },
                { type: 'bike', label: 'Easy Spin', duration: '35m', intensity: 0.5, detailSuffix: 'Low HR' },
                { type: 'rest', label: 'Stretching', duration: '5m', intensity: 0, detailSuffix: 'Full body' },
            ]
        },
        {
            id: 'low2',
            title: "Mobility Session",
            subtitle: "Injury Prevention",
            duration: "30m",
            tss: 10,
            steps: [
                { type: 'rest', label: 'Joint Circles', duration: '5m', intensity: 0, detailSuffix: 'Hips/Ankles' },
                { type: 'rest', label: 'Full Body Flow', duration: '20m', intensity: 0, detailSuffix: 'Dynamic stretching' },
                { type: 'rest', label: 'Savasana', duration: '5m', intensity: 0, detailSuffix: 'Stillness' },
            ]
        },
        {
            id: 'low3',
            title: "Z1 Heart Rate Flush",
            subtitle: "Metabolic Clearance",
            duration: "40m",
            tss: 20,
            steps: [
                { type: 'run', label: 'Start Walk', duration: '5m', intensity: 0.6, detailSuffix: 'Very slow' },
                { type: 'run', label: 'Zone 1 Jog', duration: '30m', intensity: 0.7, detailSuffix: 'Keep HR Low' },
                { type: 'run', label: 'Finish Walk', duration: '5m', intensity: 0.6, detailSuffix: 'Deep breaths' },
            ]
        }
    ]
};

export default function WorkoutExecuter() {
    const [synced, setSynced] = useState(false);
    const [selectedWorkout, setSelectedWorkout] = useState(() => {
        const saved = localStorage.getItem('tri-trainer-selected-workout');
        return saved ? JSON.parse(saved) : null;
    });

    // Load Thresholds
    const thresholds = JSON.parse(localStorage.getItem('garmin_thresholds') || 'null');

    // Scaling Helper
    const scaleStep = (step) => {
        if (step.intensity === 0) return step.detailSuffix;

        if (step.type === 'bike') {
            const ftp = thresholds?.cyclingFtp || 200; // Fallback to 200W
            const watts = Math.round(ftp * step.intensity);
            return `@ ${watts}W ${step.detailSuffix}`;
        }

        if (step.type === 'run') {
            const ltVal = thresholds?.runningLtPace || 0.36; // Fallback to ~4:35/km equiv
            // Correct formula for min/km: 100 / (val * 60)
            const baseMinPerKm = 100 / (ltVal * 60);
            const targetMinPerKm = baseMinPerKm / step.intensity;

            const mins = Math.floor(targetMinPerKm);
            const secs = Math.round((targetMinPerKm - mins) * 60);
            const paceStr = `${mins}:${secs.toString().padStart(2, '0')}`;
            return `@ ${paceStr}/km ${step.detailSuffix}`;
        }

        return step.detailSuffix;
    };

    // Detect Readiness
    const getReadiness = () => {
        try {
            const stats = JSON.parse(localStorage.getItem('garmin_stats_today'));
            if (!stats || !stats.sleepScore) return 'MODERATE';
            if (stats.sleepScore > 80) return 'HIGH';
            if (stats.sleepScore > 50) return 'MODERATE';
            return 'RECOVERY';
        } catch {
            return 'MODERATE';
        }
    };

    const readiness = getReadiness();
    const options = WORKOUT_TEMPLATES[readiness];
    // Gear Checklist State
    const [gearItems, setGearItems] = useState(() => {
        const saved = localStorage.getItem('tri-trainer-gear-check');
        return saved ? JSON.parse(saved) : [
            { id: 1, label: 'Running Shoes', completed: false },
            { id: 2, label: 'Heart Rate Monitor', completed: false },
            { id: 3, label: 'Water Bottles', completed: false }
        ];
    });

    const [newItem, setNewItem] = useState('');

    useEffect(() => {
        localStorage.setItem('tri-trainer-gear-check', JSON.stringify(gearItems));
    }, [gearItems]);

    useEffect(() => {
        if (selectedWorkout) {
            localStorage.setItem('tri-trainer-selected-workout', JSON.stringify(selectedWorkout));
        } else {
            localStorage.removeItem('tri-trainer-selected-workout');
        }
    }, [selectedWorkout]);

    const handleSync = () => {
        setSynced(true);
        setTimeout(() => setSynced(false), 3000);
    };

    const addItem = (e) => {
        e.preventDefault();
        if (!newItem.trim()) return;
        setGearItems([...gearItems, { id: Date.now(), label: newItem.trim(), completed: false }]);
        setNewItem('');
    };

    const toggleItem = (id) => {
        setGearItems(gearItems.map(item =>
            item.id === id ? { ...item, completed: !item.completed } : item
        ));
    };

    const removeItem = (id) => {
        setGearItems(gearItems.filter(item => item.id !== id));
    };

    const selectMission = (workout) => {
        setSelectedWorkout(workout);
    };

    const resetMission = () => {
        setSelectedWorkout(null);
    };

    // If no workout selected, show the selection UI
    if (!selectedWorkout) {
        return (
            <div className="max-w-4xl mx-auto space-y-8 pb-20">
                <header className="text-center">
                    <h2 className="text-primary text-sm font-bold uppercase tracking-widest mb-2">DAILY MISSIONS</h2>
                    <h1 className="text-4xl font-black italic text-white uppercase tracking-tighter">Choose Your Focus</h1>
                    <div className="mt-4 inline-flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
                        <span className="text-xs text-muted uppercase">Today's Readiness:</span>
                        <span className={`text-xs font-bold uppercase ${readiness === 'HIGH' ? 'text-green-500' : readiness === 'MODERATE' ? 'text-yellow-500' : 'text-red-500'}`}>
                            {readiness}
                        </span>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {options.map((option) => (
                        <button
                            key={option.id}
                            onClick={() => selectMission(option)}
                            className="bg-surface border border-white/10 rounded-3xl p-6 text-left hover:border-primary/50 transition-all hover:scale-[1.02] group"
                        >
                            <div className="text-primary text-[10px] font-bold uppercase mb-2 tracking-widest">
                                {option.subtitle}
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">{option.title}</h3>
                            <div className="flex items-center gap-4 text-xs text-muted mb-6">
                                <div className="flex items-center gap-1"><Watch className="w-3 h-3" /> {option.duration}</div>
                                <div className="flex items-center gap-1"><Zap className="w-3 h-3 text-secondary" /> {option.tss} TSS</div>
                            </div>

                            <div className="space-y-2 mb-8">
                                {option.steps.slice(0, 3).map((step, i) => (
                                    <div key={i} className="text-[10px] text-gray-500 flex items-center gap-2">
                                        <div className="w-1 h-1 bg-white/20 rounded-full" />
                                        {step.label}: <span className="text-gray-400 font-mono">{scaleStep(step)}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="w-full py-3 rounded-xl bg-white/5 group-hover:bg-primary group-hover:text-black text-white text-xs font-bold uppercase tracking-widest text-center transition-colors">
                                Select Mission
                            </div>
                        </button>
                    ))}
                </div>

                {/* Gear Check (Always visible even during selection) */}
                <div className="mt-12 bg-surface border border-white/5 rounded-3xl p-6 max-w-sm mx-auto">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Footprints className="w-5 h-5 text-orange-500" />
                        Gear Check
                    </h3>
                    <div className="space-y-3 mb-6">
                        {gearItems.map(item => (
                            <div key={item.id} className="flex items-center group">
                                <button onClick={() => toggleItem(item.id)} className="flex items-center gap-2 flex-1 text-left">
                                    {item.completed ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4 text-muted group-hover:text-white" />}
                                    <span className={`text-sm ${item.completed ? 'text-muted line-through' : 'text-white'}`}>{item.label}</span>
                                </button>
                                <button onClick={() => removeItem(item.id)} className="opacity-0 group-hover:opacity-100 p-1 text-muted hover:text-red-500 transition-opacity"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-20">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <button
                        onClick={resetMission}
                        className="text-[10px] font-bold text-muted hover:text-white uppercase tracking-widest mb-2 flex items-center gap-1"
                    >
                        <ChevronRight className="w-3 h-3 rotate-180" /> Change Mission
                    </button>
                    <h2 className="text-secondary text-sm font-bold uppercase tracking-widest mb-1">{selectedWorkout.subtitle}</h2>
                    <h1 className="text-3xl font-black italic text-white uppercase">{selectedWorkout.title}</h1>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-bold text-white">{selectedWorkout.duration}</div>
                    <div className="text-sm text-muted">TSS: {selectedWorkout.tss}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Left Col: Workout Steps */}
                <div className="md:col-span-2 space-y-4">
                    <div className="bg-surface border border-white/5 rounded-3xl p-6">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <Watch className="w-5 h-5 text-primary" />
                            Session Structure
                        </h3>

                        <div className="space-y-4 relative">
                            {/* Connecting Line */}
                            <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-white/10" />

                            {selectedWorkout.steps.map((step, idx) => (
                                <div key={idx} className={`relative pl-12 py-2 flex items-center justify-between group`}>
                                    {/* Status Dot */}
                                    <div className={`active-marker absolute left-3 w-4 h-4 rounded-full border-2 z-10 
                                        ${step.completed ? 'bg-primary border-primary' :
                                            step.active ? 'bg-black border-primary animate-pulse' : 'bg-black border-white/20'}
                                     `}>
                                        {step.completed && <CheckCircle className="w-3 h-3 text-black absolute top-0 left-0" />}
                                    </div>

                                    <div>
                                        <div className={`text-sm font-bold ${step.active ? 'text-white' : 'text-muted'}`}>
                                            {step.label}
                                        </div>
                                        <div className={`text-lg font-mono ${step.active ? 'text-primary' : 'text-gray-500'}`}>
                                            {step.duration} <span className="text-sm font-sans text-muted">{scaleStep(step)}</span>
                                        </div>
                                    </div>

                                    {step.active && (
                                        <div className="px-3 py-1 rounded bg-primary/20 text-primary text-xs font-bold uppercase animate-pulse">
                                            Current
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Sync Button */}
                    <button
                        onClick={handleSync}
                        disabled={synced}
                        className={`w-full py-4 rounded-xl font-black italic uppercase tracking-wider text-lg transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary/20
                            ${synced ? 'bg-secondary text-black' : 'bg-primary hover:bg-primary/90 text-black'}
                        `}
                    >
                        {synced ? (
                            <>
                                <CheckCircle className="w-6 h-6" />
                                Sent to Device
                            </>
                        ) : (
                            <>
                                <Zap className="w-6 h-6 fill-current" />
                                Push to Garmin Watch
                            </>
                        )}
                    </button>
                </div>

                {/* Right Col: Gear Check (Interactive) */}
                <div className="space-y-6">
                    <div className="bg-surface border border-white/5 rounded-3xl p-6">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <Footprints className="w-5 h-5 text-orange-500" />
                            Gear Check
                        </h3>

                        {/* Gear List */}
                        <div className="space-y-3 mb-6">
                            {gearItems.length === 0 && (
                                <div className="text-xs text-muted italic p-2">No items added to gear check.</div>
                            )}
                            {gearItems.map(item => (
                                <div key={item.id} className="flex items-center group">
                                    <button
                                        onClick={() => toggleItem(item.id)}
                                        className="flex items-center gap-2 flex-1 text-left"
                                    >
                                        {item.completed ? (
                                            <CheckSquare className="w-4 h-4 text-primary" />
                                        ) : (
                                            <Square className="w-4 h-4 text-muted group-hover:text-white" />
                                        )}
                                        <span className={`text-sm ${item.completed ? 'text-muted line-through' : 'text-white'}`}>
                                            {item.label}
                                        </span>
                                    </button>
                                    <button
                                        onClick={() => removeItem(item.id)}
                                        className="opacity-0 group-hover:opacity-100 p-1 text-muted hover:text-red-500 transition-opacity"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Add New Item */}
                        <form onSubmit={addItem} className="relative">
                            <input
                                type="text"
                                value={newItem}
                                onChange={(e) => setNewItem(e.target.value)}
                                placeholder="Add gear..."
                                className="w-full bg-black/40 border border-white/10 rounded-lg py-2 pl-3 pr-10 text-xs text-white placeholder:text-muted focus:outline-none focus:border-primary/50 transition-colors"
                            />
                            <button
                                type="submit"
                                className="absolute right-1.5 top-1.5 p-1 bg-primary/20 hover:bg-primary/30 text-primary rounded"
                            >
                                <Plus className="w-3.5 h-3.5" />
                            </button>
                        </form>
                    </div>
                </div>

            </div>
        </div>
    );
}
