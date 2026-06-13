import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import LoginPage from './pages/LoginPage.js';
import Navbar from './components/Navbar.js';

// Import Pages
import AdminDashboard from './pages/AdminDashboard.js';
import TeacherDashboard from './pages/TeacherDashboard.js';
import StudentDashboard from './pages/StudentDashboard.js';
import AttendanceTracking from './pages/AttendanceTracking.js';
import PredictionPage from './pages/PredictionPage.js';
import AnalyticsPage from './pages/AnalyticsPage.js';
import ReportsPage from './pages/ReportsPage.js';
import AIAssistantPage from './pages/AIAssistantPage.js';
import StudentProfile from './pages/StudentProfile.js';

const AppContent: React.FC = () => {
    const { user, isLoading } = useAuth();
    const [currentTab, setCurrentTab] = useState<string>('dashboard');

    // Reset to main dashboard tab on login role change
    useEffect(() => {
        if (user) {
            setCurrentTab('dashboard');
        }
    }, [user]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-950 flex justify-center items-center">
                <div className="flex flex-col items-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
                    <span className="text-xs text-slate-400 mt-4 tracking-widest uppercase animate-pulse">Initializing Portal...</span>
                </div>
            </div>
        );
    }

    if (!user) {
        return <LoginPage />;
    }

    const renderRolePage = () => {
        const role = user.role;

        // Route matching based on Tab selection & Authorization
        if (role === 'admin') {
            switch (currentTab) {
                case 'dashboard':
                    return <AdminDashboard />;
                case 'analytics':
                    return <AnalyticsPage />;
                case 'reports':
                    return <ReportsPage />;
                case 'assistant':
                    return <AIAssistantPage />;
                default:
                    return <AdminDashboard />;
            }
        } else if (role === 'teacher') {
            switch (currentTab) {
                case 'dashboard':
                    return <TeacherDashboard />;
                case 'attendance':
                    return <AttendanceTracking />;
                case 'prediction':
                    return <PredictionPage />;
                case 'analytics':
                    return <AnalyticsPage />;
                case 'reports':
                    return <ReportsPage />;
                case 'assistant':
                    return <AIAssistantPage />;
                default:
                    return <TeacherDashboard />;
            }
        } else if (role === 'student') {
            switch (currentTab) {
                case 'dashboard':
                    return <StudentDashboard />;
                case 'profile':
                    return <StudentProfile studentId={user.referenceId.toString()} />;
                default:
                    return <StudentDashboard />;
            }
        }

        return <div className="text-center py-8">Role Unauthorized. Contact Administrator.</div>;
    };

    // Human-readable titles based on tab IDs
    const getTabTitle = (tabId: string) => {
        switch (tabId) {
            case 'dashboard': return 'Dashboard Overview';
            case 'attendance': return 'Attendance Registry';
            case 'prediction': return 'Prediction Playground';
            case 'analytics': return 'Performance Analytics';
            case 'reports': return 'Report Export Center';
            case 'assistant': return 'AI Counseling Advisor';
            case 'profile': return 'My Student Profile';
            default: return 'Portal System';
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col md:flex-row">
            {/* Left Sidebar Menu */}
            <Navbar currentTab={currentTab} onTabChange={setCurrentTab} />
            
            {/* Right main container */}
            <main className="flex-1 md:pl-64 min-w-0 flex flex-col">
                {/* Desktop top header bar */}
                <header className="hidden md:flex h-16 bg-slate-900/40 border-b border-slate-800/80 items-center justify-between px-8 sticky top-0 backdrop-blur z-20 print:hidden">
                    <h2 className="font-extrabold text-sm text-slate-400 uppercase tracking-widest">
                        {getTabTitle(currentTab)}
                    </h2>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5 font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/10">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            Live Server Online
                        </span>
                        <span>|</span>
                        <span>Role: <strong className="text-slate-300 capitalize">{user.role}</strong></span>
                    </div>
                </header>

                {/* Subpage content */}
                <div className="p-4 lg:p-8 flex-1">
                    {renderRolePage()}
                </div>
            </main>
        </div>
    );
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
};

export default App;
