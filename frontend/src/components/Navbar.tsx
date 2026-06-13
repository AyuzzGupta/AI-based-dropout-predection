import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';

interface NavbarProps {
    currentTab: string;
    onTabChange: (tab: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentTab, onTabChange }) => {
    const { user, logout } = useAuth();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    if (!user) return null;

    const role = user.role;

    // Navigation links with SVG icons
    const navLinks = [
        {
            id: 'dashboard',
            label: 'Dashboard',
            roles: ['admin', 'teacher', 'student'],
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
            )
        },
        {
            id: 'attendance',
            label: 'Attendance Registry',
            roles: ['teacher', 'admin'],
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
            )
        },
        {
            id: 'prediction',
            label: 'Prediction Playground',
            roles: ['teacher'],
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
            )
        },
        {
            id: 'analytics',
            label: 'SaaS Analytics',
            roles: ['teacher', 'admin'],
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            )
        },
        {
            id: 'reports',
            label: 'Export Reports',
            roles: ['teacher', 'admin'],
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            )
        },
        {
            id: 'assistant',
            label: 'AI Chat Advisor',
            roles: ['teacher', 'admin'],
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
            )
        },
        {
            id: 'profile',
            label: 'My Portal File',
            roles: ['student'],
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            )
        }
    ];

    const activeLinks = navLinks.filter(link => link.roles.includes(role));

    const getRolePillColor = (r: string) => {
        switch (r) {
            case 'admin': return 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20';
            case 'teacher': return 'bg-violet-500/10 text-violet-400 border border-violet-500/20';
            default: return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
        }
    };

    const handleLinkClick = (tabId: string) => {
        onTabChange(tabId);
        setIsMobileOpen(false);
    };

    return (
        <>
            {/* Desktop Left Sidebar Navigation */}
            <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col bg-slate-900 border-r border-slate-800/80 z-30 shadow-lg">
                <div className="flex flex-col flex-1 min-h-0">
                    {/* SaaS Logo Area */}
                    <div className="flex items-center h-16 flex-shrink-0 px-6 border-b border-slate-800/50">
                        <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-600/20">
                                <span className="font-black text-sm text-white">AP</span>
                            </div>
                            <span className="font-extrabold text-sm text-white tracking-widest uppercase">EduPulse SaaS</span>
                        </div>
                    </div>

                    {/* Links */}
                    <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
                        {activeLinks.map((link) => {
                            const isActive = currentTab === link.id;
                            return (
                                <button
                                    key={link.id}
                                    onClick={() => handleLinkClick(link.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 group ${
                                        isActive
                                            ? 'bg-slate-800 text-cyan-400 font-semibold shadow-inner'
                                            : 'text-slate-400 hover:bg-slate-800/55 hover:text-slate-100'
                                    }`}
                                >
                                    <span className={`${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'} transition-colors`}>
                                        {link.icon}
                                    </span>
                                    {link.label}
                                </button>
                            );
                        })}
                    </nav>

                    {/* User profile footer */}
                    <div className="p-4 border-t border-slate-800/80 bg-slate-950/20">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white border border-slate-700/50">
                                {user.profile?.name?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-white truncate">{user.profile?.name}</p>
                                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 uppercase tracking-wider ${getRolePillColor(user.role)}`}>
                                    {user.role}
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="w-full flex items-center justify-center gap-2 py-2 px-4 border border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Log Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Mobile Top Navigation Header */}
            <header className="md:hidden bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 h-16 sticky top-0 z-30 print:hidden">
                <button
                    onClick={() => setIsMobileOpen(true)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
                    aria-label="Open menu"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center">
                        <span className="font-bold text-[10px] text-white">EP</span>
                    </div>
                    <span className="font-bold text-xs text-white tracking-widest uppercase">EduPulse</span>
                </div>
                <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-300 text-xs">
                    {user.profile?.name?.[0]?.toUpperCase() || 'U'}
                </div>
            </header>

            {/* Mobile Sidebar Sliding Drawer Backdrop */}
            {isMobileOpen && (
                <div 
                    onClick={() => setIsMobileOpen(false)}
                    className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
                />
            )}

            {/* Mobile Sidebar Sliding Drawer Panel */}
            <div className={`md:hidden fixed inset-y-0 left-0 w-64 bg-slate-900 border-r border-slate-800 z-50 transform transition-transform duration-300 ease-in-out ${
                isMobileOpen ? 'translate-x-0' : '-translate-x-full'
            } print:hidden`}>
                <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between px-6 h-16 border-b border-slate-800">
                        <span className="font-extrabold text-sm text-white tracking-widest uppercase">EduPulse SaaS</span>
                        <button
                            onClick={() => setIsMobileOpen(false)}
                            className="p-2 text-slate-400 hover:text-white rounded"
                            aria-label="Close menu"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
                        {activeLinks.map((link) => {
                            const isActive = currentTab === link.id;
                            return (
                                <button
                                    key={link.id}
                                    onClick={() => handleLinkClick(link.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-all ${
                                        isActive
                                            ? 'bg-slate-800 text-cyan-400 font-semibold'
                                            : 'text-slate-400 hover:bg-slate-800/40 hover:text-white'
                                    }`}
                                >
                                    <span className={isActive ? 'text-cyan-400' : 'text-slate-500'}>
                                        {link.icon}
                                    </span>
                                    {link.label}
                                </button>
                            );
                        })}
                    </nav>

                    <div className="p-4 border-t border-slate-800">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-white">
                                {user.profile?.name?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-white truncate">{user.profile?.name}</p>
                                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 uppercase ${getRolePillColor(user.role)}`}>
                                    {user.role}
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white rounded-lg text-xs font-semibold transition-all"
                        >
                            Log Out
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;
