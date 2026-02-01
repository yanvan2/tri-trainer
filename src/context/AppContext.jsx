import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
    // Initialize state from localStorage or defaults
    const [activities, setActivities] = useState(() => {
        const saved = localStorage.getItem('tri-trainer-activities');
        return saved ? JSON.parse(saved) : [];
    });

    const [goals, setGoals] = useState(() => {
        const saved = localStorage.getItem('tri-trainer-goals');
        return saved ? JSON.parse(saved) : {
            weeklyDistance: 0,
            weeklyTime: 0
        };
    });

    // Goal Configuration State (Lifted from Goals.jsx)
    const [goalConfig, setGoalConfig] = useState(() => {
        const saved = localStorage.getItem('tri-trainer-goal-config');
        return saved ? JSON.parse(saved) : {
            discipline: 'triathlon',
            triMode: 'olympic',
            goalType: 'maintain'
        };
    });

    // Persist to localStorage whenever state changes
    useEffect(() => {
        localStorage.setItem('tri-trainer-activities', JSON.stringify(activities));
    }, [activities]);

    useEffect(() => {
        localStorage.setItem('tri-trainer-goals', JSON.stringify(goals));
    }, [goals]);

    useEffect(() => {
        localStorage.setItem('tri-trainer-goal-config', JSON.stringify(goalConfig));
    }, [goalConfig]);


    const addActivity = (activity) => {
        setActivities(prev => [
            { id: Date.now().toString(), createdAt: new Date().toISOString(), ...activity },
            ...prev
        ]);
    };

    const deleteActivity = (id) => {
        setActivities(prev => prev.filter(a => a.id !== id));
    };

    return (
        <AppContext.Provider value={{
            activities,
            setActivities,
            addActivity,
            deleteActivity,
            goals,
            setGoals,
            goalConfig,
            setGoalConfig
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}
