import React, { useState } from 'react';
import { X, Lock, Check, AlertCircle, Loader2 } from 'lucide-react';
import { API_BASE_URL } from '../config';

export default function GarminLoginModal({ isOpen, onClose, onSyncComplete }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [status, setStatus] = useState('idle'); // idle, auth, syncing, success

    if (!isOpen) return null;

    const handleSync = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        setStatus('auth');

        try {
            // 1. Sync Activities
            const resAct = await fetch(`${API_BASE_URL}/api/garmin/activities`, {
                headers: {
                    'x-garmin-email': email,
                    'x-garmin-password': password
                }
            });

            if (!resAct.ok) {
                if (resAct.status === 401 || resAct.status === 403) {
                    throw new Error("Invalid Email or Password");
                }
                throw new Error("Garmin Server Error. MFA might be required (not supported).");
            }

            const acts = await resAct.json();
            // Save acts to local storage (or merge in parent)
            localStorage.setItem('garmin_activities', JSON.stringify(acts));

            // 2. Sync Stats (Today, 7-Day Average, and Thresholds)
            setStatus('syncing');
            const [resToday, res7d, resThresholds] = await Promise.all([
                fetch(`${API_BASE_URL}/api/garmin/stats/today`, {
                    headers: { 'x-garmin-email': email, 'x-garmin-password': password }
                }),
                fetch(`${API_BASE_URL}/api/garmin/stats`, {
                    headers: { 'x-garmin-email': email, 'x-garmin-password': password }
                }),
                fetch(`${API_BASE_URL}/api/garmin/thresholds`, {
                    headers: { 'x-garmin-email': email, 'x-garmin-password': password }
                })
            ]);

            if (resToday.ok) {
                const statsToday = await resToday.json();
                localStorage.setItem('garmin_stats_today', JSON.stringify(statsToday));
            }
            if (res7d.ok) {
                const stats7d = await res7d.json();
                localStorage.setItem('garmin_stats_7d', JSON.stringify(stats7d));
            }
            if (resThresholds.ok) {
                const thresholds = await resThresholds.json();
                localStorage.setItem('garmin_thresholds', JSON.stringify(thresholds));
            }

            // Success
            setStatus('success');

            // Save credentials for next time (simple local storage for prototype)
            localStorage.setItem('garmin_creds', JSON.stringify({ email, password }));

            setTimeout(() => {
                onSyncComplete(acts);
                onClose();
            }, 1500);

        } catch (err) {
            console.error(err);
            setError(err.message);
            setStatus('idle');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-surface border border-white/10 rounded-2xl w-full max-w-sm p-6 relative">

                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="text-center mb-6">
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Garmin_Logo.svg/2560px-Garmin_Logo.svg.png"
                        alt="Garmin"
                        className="h-6 mx-auto mb-4 invert"
                    />
                    <h2 className="text-xl font-bold text-white">Connect Garmin</h2>
                    <p className="text-sm text-muted">
                        Enter your credentials to sync activities and health stats.
                    </p>
                </div>

                {status === 'success' ? (
                    <div className="flex flex-col items-center justify-center py-8 text-green-500 animate-in fade-in zoom-in">
                        <Check className="w-16 h-16 mb-4" />
                        <span className="font-bold text-lg">Sync Complete!</span>
                    </div>
                ) : (
                    <form onSubmit={handleSync} className="space-y-4">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-3 rounded-lg flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="text-xs font-bold text-muted uppercase block mb-1">Email</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                                placeholder="athlete@example.com"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-bold text-muted uppercase block mb-1">Password</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white focus:border-primary outline-none focus:ring-1 focus:ring-primary"
                                placeholder="••••••••"
                            />
                        </div>

                        <div className="text-[10px] text-gray-500 flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            Credentials are sent securely to your server.
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    {status === 'auth' ? 'Authenticating...' : 'Syncing Data...'}
                                </>
                            ) : (
                                'Sync Now'
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
