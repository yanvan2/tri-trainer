import React, { useState } from 'react';
import { Play, Watch, Footprints, Droplets, Zap, ChevronRight, CheckCircle } from 'lucide-react';

/* Mock Workout Data */
const workout = {
    title: "The Threshold Destroyer",
    subtitle: "Bike/Run Brick Session",
    duration: "2h 15m",
    tss: 145,
    steps: [
        { type: 'warmup', label: 'Warm Up', duration: '20m', details: '@ 140W (Z2)', completed: true },
        { type: 'main', label: 'Main Set', duration: '4x8m', details: '@ 265W (FTP) / 2m Rest', active: true },
        { type: 'run', label: 'T-Run', duration: '5km', details: '@ Race Pace (4:15/km)', upcoming: true },
        { type: 'cooldown', label: 'Cool Down', duration: '10m', details: 'Easy Spin', upcoming: true },
    ],
    gear: {
        shoe: 'Saucony Endorphin Pro 3',
        distance: 480,
        status: 'warning', // ok, warning, critical
        warning: 'AI suggests retiring them in 20km.'
    },
    nutrition: {
        carbs: 75,
        sodium: 800,
        hydration: 1.2,
        plan: [
            { time: '0:00', item: 'Pre-load: 500ml Electrolyte' },
            { time: '0:40', item: 'Gel (25g Carb)' },
            { time: '1:20', item: 'Gel (25g Carb) + Salt Tab' },
            { time: 'T2', item: 'Gel (25g Carb) - Caffeine' }
        ]
    }
};

export default function WorkoutExecuter() {
    const [synced, setSynced] = useState(false);

    const handleSync = () => {
        setSynced(true);
        setTimeout(() => setSynced(false), 3000);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-20">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-secondary text-sm font-bold uppercase tracking-widest mb-1">{workout.subtitle}</h2>
                    <h1 className="text-3xl font-black italic text-white uppercase">{workout.title}</h1>
                </div>
                <div className="text-right">
                    <div className="text-2xl font-bold text-white">{workout.duration}</div>
                    <div className="text-sm text-muted">TSS: {workout.tss}</div>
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

                            {workout.steps.map((step, idx) => (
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
                                            {step.duration} <span className="text-sm font-sans text-muted">{step.details}</span>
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

                {/* Right Col: Gear & Fuel */}
                <div className="space-y-6">
                    {/* Gear Card */}
                    <div className="bg-surface border border-white/5 rounded-3xl p-6">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <Footprints className="w-5 h-5 text-orange-500" />
                            Gear Check
                        </h3>
                        <div className="text-sm font-medium text-white mb-2">{workout.gear.shoe}</div>

                        <div className="w-full bg-white/10 rounded-full h-2 mb-2">
                            <div className="bg-orange-500 h-2 rounded-full" style={{ width: '90%' }} />
                        </div>
                        <div className="flex justify-between text-xs text-muted mb-4">
                            <span>{workout.gear.distance}km</span>
                            <span>Limit: 500km</span>
                        </div>

                        {workout.gear.status === 'warning' && (
                            <div className="bg-orange-500/10 border border-orange-500/20 p-3 rounded-xl text-xs text-orange-400">
                                {workout.gear.warning}
                            </div>
                        )}
                    </div>

                    {/* Fueling Plan */}
                    <div className="bg-surface border border-white/5 rounded-3xl p-6">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <Droplets className="w-5 h-5 text-cyan-400" />
                            Fueling Strategy
                        </h3>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-white/5 p-3 rounded-xl text-center">
                                <div className="text-xl font-bold text-white">{workout.nutrition.carbs}g</div>
                                <div className="text-[10px] text-muted uppercase">Carbs/Hr</div>
                            </div>
                            <div className="bg-white/5 p-3 rounded-xl text-center">
                                <div className="text-xl font-bold text-white">{workout.nutrition.sodium}mg</div>
                                <div className="text-[10px] text-muted uppercase">Sodium</div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {workout.nutrition.plan.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-sm py-2 border-b border-white/5 last:border-0">
                                    <span className="font-mono text-cyan-400">{item.time}</span>
                                    <span className="text-gray-300">{item.item}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
