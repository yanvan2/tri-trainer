import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, User, Activity, Trophy, Weight, CheckCircle } from 'lucide-react';

export default function Onboarding({ onComplete, initialData }) {
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({
        name: initialData?.name || '',
        age: initialData?.age || '',
        gender: initialData?.gender || '',
        weight: initialData?.weight || '',
        height: initialData?.height || '',
        experience: initialData?.experience || 'beginner',
        goal: initialData?.goal || '70.3',
        weeklyHours: initialData?.weeklyHours || 8,
        garminEmail: initialData?.garminEmail || '',
        garminPassword: initialData?.garminPassword || ''
    });

    const updateData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const nextStep = () => setStep(prev => prev + 1);
    const prevStep = () => setStep(prev => prev - 1);

    const finish = () => {
        // Save to local storage
        localStorage.setItem('user_profile', JSON.stringify(formData));
        if (onComplete) {
            onComplete(formData);
        }
    };

    const variants = {
        enter: (direction) => ({
            x: direction > 0 ? 1000 : -1000,
            opacity: 0
        }),
        center: {
            zIndex: 1,
            x: 0,
            opacity: 1
        },
        exit: (direction) => ({
            zIndex: 0,
            x: direction < 0 ? 1000 : -1000,
            opacity: 0
        })
    };

    // Step Components
    const WelcomeStep = () => (
        <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 border border-primary">
                <User className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-4xl font-black italic text-white tracking-tighter">INITIATE ATHLETE PROFILE</h2>
            <p className="text-muted text-lg max-w-md mx-auto">
                To build your custom AI training plan, we need to calibrate your baseline metrics.
            </p>
            <div className="pt-8">
                <input
                    type="text"
                    placeholder="ENTER YOUR NAME"
                    value={formData.name}
                    onChange={(e) => updateData('name', e.target.value)}
                    className="bg-transparent border-b-2 border-white/20 text-center text-3xl font-bold text-white placeholder:text-white/20 focus:border-primary focus:outline-none w-full max-w-xs py-2 uppercase"
                />
            </div>
        </div>
    );

    const BiometricsStep = () => (
        <div className="space-y-8">
            <h2 className="text-3xl font-black italic text-white tracking-tighter text-center">BIOMETRICS</h2>
            <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">
                <div className="bg-surface border border-white/10 rounded-2xl p-4">
                    <label className="text-xs font-bold text-muted uppercase">Age</label>
                    <input
                        type="number"
                        value={formData.age}
                        onChange={(e) => updateData('age', e.target.value)}
                        className="w-full bg-transparent text-3xl font-bold text-white focus:outline-none mt-2"
                        placeholder="00"
                    />
                </div>
                <div className="bg-surface border border-white/10 rounded-2xl p-4">
                    <label className="text-xs font-bold text-muted uppercase">Gender</label>
                    <select
                        value={formData.gender}
                        onChange={(e) => updateData('gender', e.target.value)}
                        className="w-full bg-transparent text-xl font-bold text-white focus:outline-none mt-2 appearance-none"
                    >
                        <option value="" disabled>Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div className="bg-surface border border-white/10 rounded-2xl p-4">
                    <label className="text-xs font-bold text-muted uppercase">Weight (kg)</label>
                    <input
                        type="number"
                        value={formData.weight}
                        onChange={(e) => updateData('weight', e.target.value)}
                        className="w-full bg-transparent text-3xl font-bold text-white focus:outline-none mt-2"
                        placeholder="00"
                    />
                </div>
                <div className="bg-surface border border-white/10 rounded-2xl p-4">
                    <label className="text-xs font-bold text-muted uppercase">Height (cm)</label>
                    <input
                        type="number"
                        value={formData.height}
                        onChange={(e) => updateData('height', e.target.value)}
                        className="w-full bg-transparent text-3xl font-bold text-white focus:outline-none mt-2"
                        placeholder="000"
                    />
                </div>
            </div>
        </div>
    );

    const GarminAuthStep = () => (
        <div className="space-y-8">
            <h2 className="text-3xl font-black italic text-white tracking-tighter text-center max-w-lg mx-auto">SYNC GARMIN CONNECT</h2>
            <p className="text-muted text-center max-w-sm mx-auto">
                Connect your account to sync workouts and health metrics automatically.
                <br /><span className="text-xs text-red-400">Credentials are stored locally on your device.</span>
            </p>
            <div className="space-y-4 max-w-md mx-auto">
                <div className="bg-surface border border-white/10 rounded-2xl p-4">
                    <label className="text-xs font-bold text-muted uppercase">Garmin Email</label>
                    <input
                        type="email"
                        value={formData.garminEmail}
                        onChange={(e) => updateData('garminEmail', e.target.value)}
                        className="w-full bg-transparent text-xl font-bold text-white focus:outline-none mt-2"
                        placeholder="athlete@example.com"
                    />
                </div>
                <div className="bg-surface border border-white/10 rounded-2xl p-4">
                    <label className="text-xs font-bold text-muted uppercase">Garmin Password</label>
                    <input
                        type="password"
                        value={formData.garminPassword}
                        onChange={(e) => updateData('garminPassword', e.target.value)}
                        className="w-full bg-transparent text-xl font-bold text-white focus:outline-none mt-2"
                        placeholder="••••••••"
                    />
                </div>
            </div>
        </div>
    );

    const ExperienceStep = () => (
        <div className="space-y-8">
            <h2 className="text-3xl font-black italic text-white tracking-tighter text-center">TRIATHLON EXPERIENCE</h2>
            <div className="grid gap-4 max-w-md mx-auto">
                {[
                    { id: 'beginner', label: 'Rookie', desc: 'First triathlon or < 1 year experience' },
                    { id: 'intermediate', label: 'Age Grouper', desc: 'Consistent racing for 2+ years' },
                    { id: 'elite', label: 'Elite / Pro', desc: 'Podium contender or KQ qualifier' },
                ].map(level => (
                    <button
                        key={level.id}
                        onClick={() => updateData('experience', level.id)}
                        className={`p-6 rounded-2xl border text-left transition-all
                            ${formData.experience === level.id
                                ? 'bg-primary/10 border-primary shadow-lg shadow-primary/10'
                                : 'bg-surface border-white/10 hover:border-white/30'}
                        `}
                    >
                        <div className={`text-xl font-bold mb-1 ${formData.experience === level.id ? 'text-primary' : 'text-white'}`}>
                            {level.label}
                        </div>
                        <div className="text-sm text-muted">{level.desc}</div>
                    </button>
                ))}
            </div>
        </div>
    );

    const GoalStep = () => (
        <div className="space-y-8">
            <h2 className="text-3xl font-black italic text-white tracking-tighter text-center">PRIMARY OBJECTIVE</h2>
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                {[
                    { id: 'sprint', label: 'Sprint', dist: '750m / 20k / 5k' },
                    { id: 'olympic', label: 'Olympic', dist: '1.5k / 40k / 10k' },
                    { id: '70.3', label: 'Ironman 70.3', dist: '1.9k / 90k / 21k' },
                    { id: '140.6', label: 'Full Ironman', dist: '3.8k / 180k / 42k' },
                ].map(goal => (
                    <button
                        key={goal.id}
                        onClick={() => updateData('goal', goal.id)}
                        className={`p-4 rounded-2xl border text-center transition-all flex flex-col items-center justify-center h-40
                            ${formData.goal === goal.id
                                ? 'bg-secondary/10 border-secondary shadow-lg shadow-secondary/10'
                                : 'bg-surface border-white/10 hover:border-white/30'}
                        `}
                    >
                        <Trophy className={`w-8 h-8 mb-3 ${formData.goal === goal.id ? 'text-secondary' : 'text-white/20'}`} />
                        <div className={`text-xl font-black italic mb-1 ${formData.goal === goal.id ? 'text-white' : 'text-white'}`}>
                            {goal.label}
                        </div>
                        <div className="text-[10px] font-bold text-muted uppercase tracking-wider">{goal.dist}</div>
                    </button>
                ))}
            </div>
        </div>
    );

    const steps = [WelcomeStep, BiometricsStep, GarminAuthStep, ExperienceStep, GoalStep];

    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">

            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/5 rounded-full blur-[100px]" />
            </div>

            <div className="w-full max-w-2xl relative z-10">
                {/* Progress Bar */}
                <div className="flex gap-2 mb-12 justify-center">
                    {steps.map((_, i) => (
                        <div key={i} className={`h-1.5 w-12 rounded-full transition-colors ${i <= step ? 'bg-white' : 'bg-white/20'}`} />
                    ))}
                </div>

                <AnimatePresence mode="wait" custom={1}>
                    <motion.div
                        key={step}
                    >
                        {steps[step]()}
                    </motion.div>
                </AnimatePresence>

                <div className="flex justify-between mt-12 max-w-md mx-auto">
                    <button
                        onClick={prevStep}
                        disabled={step === 0}
                        className={`flex items-center gap-2 font-bold uppercase tracking-wider text-sm ${step === 0 ? 'opacity-0 pointer-events-none' : 'text-muted hover:text-white'}`}
                    >
                        <ChevronLeft className="w-4 h-4" /> Back
                    </button>

                    {step < steps.length - 1 ? (
                        <button
                            onClick={nextStep}
                            disabled={step === 0 && !formData.name} // Simple validation for step 1
                            className="bg-white text-black hover:bg-gray-200 px-8 py-3 rounded-xl font-bold uppercase tracking-wide flex items-center gap-2 transition-colors disabled:opacity-50"
                        >
                            Next <ChevronRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <button
                            onClick={finish}
                            className="bg-primary hover:bg-green-400 text-black px-8 py-3 rounded-xl font-bold uppercase tracking-wide flex items-center gap-2 transition-colors shadow-lg shadow-primary/20"
                        >
                            Create Pro Account <CheckCircle className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
