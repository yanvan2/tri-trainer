import React from 'react';
import { Flag, Activity } from 'lucide-react';

export default function Heatmap({ current, target, mode }) {
    const percentage = Math.min(100, Math.max(0, (current / target) * 100));

    // Format target label based on mode
    const getLabel = (mode) => {
        switch (mode) {
            case 'sprint': return 'Sprint Distance';
            case 'olympic': return 'Olympic Distance';
            case 'half': return '70.3 Half Ironman';
            case 'full': return '140.6 Ironman';
            default: return 'Weekly Target';
        }
    };

    return (
        <div className="relative w-full h-32 bg-surface/30 backdrop-blur-md rounded-2xl overflow-hidden border border-white/5 shadow-inner group">
            {/* Background Heatmap Gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 via-yellow-500/10 to-green-500/10" />

            {/* Path Line */}
            <div className="absolute top-1/2 left-4 right-4 h-1 bg-white/10 rounded-full">
                <div
                    className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Goal Flag (End) */}
            <div className="absolute top-1/2 right-4 -translate-y-1/2 flex flex-col items-center gap-1 group-hover:scale-110 transition-transform">
                <div className="p-2 bg-secondary/20 rounded-full border border-secondary/50">
                    <Flag className="w-5 h-5 text-secondary fill-secondary/20" />
                </div>
                <span className="text-[10px] text-muted font-medium uppercase tracking-wider">{getLabel(mode)}</span>
            </div>

            {/* Current Marker (Animated) */}
            <div
                className="absolute top-1/2 -translate-y-1/2 transition-all duration-1000 ease-out z-10"
                style={{ left: `calc(${percentage}% + 16px)` }} // Offset for padding
            >
                <div className="relative -translate-x-1/2 flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-full bg-background border-2 border-primary shadow-[0_0_15px_rgba(59,130,246,0.5)] flex items-center justify-center">
                        <Activity className="w-4 h-4 text-primary" />
                    </div>
                    <div className="bg-surface/90 backdrop-blur border border-white/10 px-2 py-0.5 rounded-md text-xs font-bold shadow-lg">
                        {Math.round(percentage)}%
                    </div>
                </div>
            </div>

            {/* Decorative Grid Lines */}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_100%] pointer-events-none" />
        </div>
    );
}
