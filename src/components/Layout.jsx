import React, { useState } from 'react';
import { LayoutDashboard, Calendar, Trophy, Settings, Menu, X, Activity, Bot, Play, History, User } from 'lucide-react';
import { clsx } from 'clsx';

export default function Layout({ children, currentView, onNavigate }) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const navItems = [
        { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
        { id: 'coach', label: 'Performance Lab', icon: Bot },
        { id: 'performance', label: 'Competitive Edge', icon: Trophy },
        { id: 'calendar', label: 'Training Calendar', icon: Calendar },
        { id: 'workout', label: 'Workout Executer', icon: Play },
        { id: 'recent', label: 'Recent Workouts', icon: History },
    ];

    return (
        <div className="flex h-screen bg-background text-text overflow-hidden">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 flex-col bg-surface/50 backdrop-blur-md border-r border-white/5 h-full">
                <div className="p-6 flex items-center space-x-3">
                    <div className="p-2 bg-primary/20 rounded-lg">
                        <Activity className="w-6 h-6 text-primary" />
                    </div>
                    <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        Tri-Trainer
                    </span>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-2">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className={clsx(
                                "w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                                currentView === item.id
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted hover:bg-white/5 hover:text-text"
                            )}
                        >
                            <item.icon className={clsx("w-5 h-5", currentView === item.id ? "text-primary" : "text-muted group-hover:text-text")} />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="p-4 border-t border-white/5">
                    <button
                        onClick={() => onNavigate('profile')}
                        className={clsx(
                            "w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all text-left",
                            currentView === 'profile' ? "bg-white/10 border border-white/10" : "hover:bg-white/5"
                        )}
                    >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white">
                            ME
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">User Profile</p>
                            <p className="text-xs text-muted truncate">Pro Member</p>
                        </div>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative">
                {/* Mobile Header */}
                <header className="md:hidden flex items-center justify-between p-4 bg-surface/80 backdrop-blur-md border-b border-white/5 z-20">
                    <div className="flex items-center space-x-2">
                        <Activity className="w-6 h-6 text-primary" />
                        <span className="font-bold text-lg">Tri-Trainer</span>
                    </div>
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-2 text-muted hover:text-text"
                    >
                        {isMobileMenuOpen ? <X /> : <Menu />}
                    </button>
                </header>

                {/* Mobile Menu Overlay */}
                {isMobileMenuOpen && (
                    <div className="md:hidden absolute inset-0 bg-background/95 z-10 p-4 pt-20">
                        <nav className="space-y-2">
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        onNavigate(item.id);
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className={clsx(
                                        "w-full flex items-center space-x-3 px-4 py-4 rounded-xl transition-all",
                                        currentView === item.id ? "bg-primary/10 text-primary" : "text-text hover:bg-white/5"
                                    )}
                                >
                                    <item.icon className="w-6 h-6" />
                                    <span className="text-lg font-medium">{item.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto p-4 md:p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
