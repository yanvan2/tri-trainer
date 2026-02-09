import React, { useState, useEffect } from 'react';
import Onboarding from './Onboarding';
import { TrendingUp, Award, Calendar, Zap } from 'lucide-react';

export default function UserProfile() {
    const [profile, setProfile] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem('user_profile');
            if (saved) setProfile(JSON.parse(saved));
        } catch (e) {
            console.error(e);
        }
    }, [isEditing]);

    if (isEditing) {
        return <Onboarding
            initialData={profile}
            onComplete={(updatedProfile) => {
                if (updatedProfile) setProfile(updatedProfile);
                setIsEditing(false);
            }}
        />;
    }

    if (!profile) {
        return (
            <div className="p-10 text-center text-white bg-background h-full">
                <h1 className="text-3xl font-bold mb-4">No Profile Found</h1>
                <button
                    onClick={() => setIsEditing(true)}
                    className="bg-primary text-black px-6 py-3 rounded font-bold hover:bg-primary/90 transition"
                >
                    Create Profile
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
            {/* Header Card */}
            <div className="bg-surface border border-white/10 p-6 rounded-2xl">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-4xl font-bold text-primary mb-2">{profile.name || 'Athlete'}</h1>
                        <div className="flex gap-4 text-sm text-muted">
                            <span className="flex items-center gap-1">
                                <TrendingUp className="w-4 h-4" />
                                {profile.experience || 'Intermediate'}
                            </span>
                            <span className="flex items-center gap-1">
                                <Award className="w-4 h-4" />
                                {profile.goal || 'Performance'}
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsEditing(true)}
                        className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
                    >
                        Edit Profile
                    </button>
                </div>
            </div>

            {/* Athlete Details */}
            <div className="bg-surface border border-white/10 p-6 rounded-2xl">
                <h2 className="text-xl font-bold text-white mb-4">Athlete Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {profile.age && (
                        <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-muted" />
                            <div>
                                <div className="text-xs text-muted">Age</div>
                                <div className="text-white font-medium">{profile.age} years</div>
                            </div>
                        </div>
                    )}
                    {profile.weight && (
                        <div className="flex items-center gap-3">
                            <Zap className="w-5 h-5 text-muted" />
                            <div>
                                <div className="text-xs text-muted">Weight</div>
                                <div className="text-white font-medium">{profile.weight} kg</div>
                            </div>
                        </div>
                    )}
                    {profile.experience && (
                        <div className="flex items-center gap-3">
                            <TrendingUp className="w-5 h-5 text-muted" />
                            <div>
                                <div className="text-xs text-muted">Experience Level</div>
                                <div className="text-white font-medium capitalize">{profile.experience}</div>
                            </div>
                        </div>
                    )}
                    {profile.goal && (
                        <div className="flex items-center gap-3">
                            <Award className="w-5 h-5 text-muted" />
                            <div>
                                <div className="text-xs text-muted">Primary Goal</div>
                                <div className="text-white font-medium capitalize">{profile.goal}</div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Danger Zone */}
            <div className="bg-surface border border-red-500/20 p-6 rounded-2xl">
                <h2 className="text-lg font-bold text-red-500 mb-2">Danger Zone</h2>
                <p className="text-sm text-muted mb-4">Resetting will delete all your data including profile, activities, and goals.</p>
                <button
                    onClick={() => {
                        if (confirm('Are you sure? This will delete ALL your data and cannot be undone.')) {
                            localStorage.clear();
                            window.location.reload();
                        }
                    }}
                    className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/50 text-red-500 px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                    Reset Everything
                </button>
            </div>
        </div>
    );
}
