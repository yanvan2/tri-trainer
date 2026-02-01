import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Goals from './components/Goals';
import { AnimatePresence, motion } from 'framer-motion';
import Coach from './components/Coach';
import Performance from './components/Performance';
import Calendar from './components/Calendar';
import WorkoutExecuter from './components/WorkoutExecuter';

import RecentWorkouts from './components/RecentWorkouts';
import UserProfile from './components/UserProfile';
import Onboarding from './components/Onboarding';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [showOnboarding, setShowOnboarding] = useState(false);

  React.useEffect(() => {
    // Check if new user
    const profile = localStorage.getItem('user_profile');
    if (!profile) {
      setShowOnboarding(true);
    }
  }, []);

  if (showOnboarding) {
    return <Onboarding onComplete={() => setShowOnboarding(false)} />;
  }

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      <AnimatePresence mode="wait">
        {currentView === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }}>
            <UserProfile />
          </motion.div>
        )}
        {currentView === 'dashboard' && (
          <motion.div key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <Dashboard />
          </motion.div>
        )}
        {currentView === 'goals' && (
          <motion.div key="goals" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <Goals />
          </motion.div>
        )}
        {currentView === 'coach' && (
          <motion.div key="coach" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <Coach />
          </motion.div>
        )}
        {currentView === 'performance' && (
          <motion.div key="performance" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <Performance />
          </motion.div>
        )}
        {currentView === 'calendar' && (
          <motion.div key="calendar" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <Calendar />
          </motion.div>
        )}
        {currentView === 'workout' && (
          <motion.div key="workout" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <WorkoutExecuter />
          </motion.div>
        )}
        {currentView === 'recent' && (
          <motion.div key="recent" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <RecentWorkouts />
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

export default App;
