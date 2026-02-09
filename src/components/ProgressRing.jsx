import React from "react";
import { motion } from "framer-motion";

export const ProgressRing = ({
    radius = 60,
    stroke = 10,
    progress = 0,
    color = "#3b82f6",
    icon: Icon
}) => {
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center">
            <svg
                height={radius * 2}
                width={radius * 2}
                className="rotate-[-90deg] transition-all duration-500"
            >
                <circle
                    stroke={color}
                    strokeOpacity={0.2}
                    fill="transparent"
                    strokeWidth={stroke}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
                <motion.circle
                    stroke={color}
                    fill="transparent"
                    strokeWidth={stroke}
                    strokeDasharray={circumference + " " + circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    strokeLinecap="round"
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />
            </svg>
            {Icon && (
                <div className="absolute inset-0 flex items-center justify-center text-text">
                    <Icon className="w-8 h-8" style={{ color }} />
                </div>
            )}
        </div>
    );
};
