import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Student, RiskLevel, CounselStatus } from '../types.js';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';
import SummaryCard from '../components/SummaryCard.js';
import CounselingChatbot from '../components/CounselingChatbot.js';
import StudentTable from '../components/StudentTable.js';
import StudentProfile from './StudentProfile.js';

const PIE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];

const TeacherDashboard: React.FC = () => {
    const { user } = useAuth();
    const [students, setStudents] = useState<Student[]>([]);
    const [summary, setSummary] = useState<any>({ totalStudents: 0, highRisk: 0, mediumRisk: 0, lowRisk: 0 });
    const [analytics, setAnalytics] = useState<any>({ attendanceByRisk: [], gradeDistribution: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<RiskLevel | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [isGeneralChatbotOpen, setIsGeneralChatbotOpen] = useState(false);
    
    // View state: 'dashboard' or 'profile'
    const [profileStudentId, setProfileStudentId] = useState<string | null>(null);

    const loadDashboardData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [studentsData, summaryData, analyticsData] = await Promise.all([
                api.get('/students'),
                api.get('/dashboard/summary'),
                api.get('/analytics'),
            ]);

            setStudents(studentsData);
            setSummary(summaryData.metrics || {});
            setAnalytics(analyticsData || {});
        } catch (error) {
            console.error('Failed to load teacher dashboard data:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboardData();
    }, [loadDashboardData]);

    // Calculate Dynamic Actionable Insights
    const actionableInsights = useMemo(() => {
        if (students.length === 0) return [];
        const list = [];
        
        const highRiskCount = students.filter(s => s.riskLevel === RiskLevel.High).length;
        const pendingCounselCount = students.filter(s => s.counselStatus === CounselStatus.Pending && s.riskLevel === RiskLevel.High).length;
        const lowAttendanceCount = students.filter(s => s.attendanceRate < 75).length;
        const totalScore = students.reduce((acc, s) => acc + s.avgScore, 0);
        const avgScoreClass = Math.round(totalScore / students.length);

        if (highRiskCount > 0) {
            list.push({
                type: 'warning',
                text: `${highRiskCount} student${highRiskCount > 1 ? 's' : ''} flagged as High Dropout Risk.`,
            });
        }
        if (pendingCounselCount > 0) {
            list.push({
                type: 'action',
                text: `Urgent: ${pendingCounselCount} high-risk student${pendingCounselCount > 1 ? 's require' : ' requires'} counseling.`,
            });
        }
        if (lowAttendanceCount > 0) {
            list.push({
                type: 'info',
                text: `${lowAttendanceCount} student${lowAttendanceCount > 1 ? 's have' : ' has'} attendance below standard 75% limit.`,
            });
        }
        if (avgScoreClass > 70) {
            list.push({
                type: 'success',
                text: `Classroom average performance is stable at ${avgScoreClass}% score rating.`,
            });
        }

        return list;
    }, [students]);

    // Calculate Dynamic Priority Alerts
    const priorityAlerts = useMemo(() => {
        const list = [];
        for (const s of students) {
            if (s.attendanceRate < 70) {
                list.push({
                    id: `${s._id}-attendance`,
                    priority: 'high',
                    text: `Critical Attendance: ${s.name} is at ${s.attendanceRate}%`,
                    studentId: s._id,
                });
            }
            if (s.avgScore < 50) {
                list.push({
                    id: `${s._id}-score`,
                    priority: 'high',
                    text: `Performance Drop: ${s.name} scored ${s.avgScore}% avg`,
                    studentId: s._id,
                });
            }
            if (s.feesDueDays > 25) {
                list.push({
                    id: `${s._id}-fees`,
                    priority: 'medium',
                    text: `Fee Overdue Warning: ${s.name} is ${s.feesDueDays} days late`,
                    studentId: s._id,
                });
            }
        }
        return list;
    }, [students]);

    const filteredStudents = useMemo(() => {
        return students
            .filter(student => filter === 'all' || student.riskLevel === filter)
            .filter(student =>
                student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                student.studentId.toLowerCase().includes(searchQuery.toLowerCase())
            );
    }, [students, filter, searchQuery]);

    const handleCounsel = useCallback((student: Student) => {
        setSelectedStudent(student);
    }, []);

    const handleCloseChatbot = useCallback(() => {
        setSelectedStudent(null);
    }, []);

    const handleOpenGeneralChatbot = useCallback(() => {
        setIsGeneralChatbotOpen(true);
    }, []);

    const handleCloseGeneralChatbot = useCallback(() => {
        setIsGeneralChatbotOpen(false);
    }, []);

    const updateCounselStatus = useCallback(async (studentId: string, status: CounselStatus) => {
        try {
            await api.put(`/students/${studentId}`, { counselStatus: status });
            loadDashboardData();
            handleCloseChatbot();
        } catch (error) {
            console.error('Failed to update student status:', error);
        }
    }, [loadDashboardData, handleCloseChatbot]);

    if (profileStudentId) {
        return (
            <StudentProfile 
                studentId={profileStudentId} 
                onBack={() => setProfileStudentId(null)} 
            />
        );
    }

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-[calc(100vh-200px)]">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400 mx-auto"></div>
                    <p className="text-sm text-slate-400 mt-4 tracking-wider uppercase animate-pulse">Loading Dashboard Metrics...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">
                        Hello, {user?.profile.name || 'Teacher'}
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Here is the academic pulse of your classroom for today.
                    </p>
                </div>
                
                <div className="flex gap-2">
                    <button 
                        onClick={handleOpenGeneralChatbot}
                        className="bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 font-bold py-2 px-4 rounded-lg text-sm flex items-center gap-2 shadow transition-all"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                        General AI Advisor
                    </button>
                </div>
            </header>

            {/* Dashboard grid layout split */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main area (3 cols) */}
                <div className="lg:col-span-3 space-y-8">
                    {/* Stat Cards Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <SummaryCard 
                            title="Total Students" 
                            value={summary.totalStudents || 0}
                            trend="Roster"
                            trendType="neutral"
                            subtitle="Total Enrolled"
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
                        />
                        <SummaryCard 
                            title="High-Risk Cases" 
                            value={summary.highRisk || 0}
                            trend={summary.highRisk > 0 ? "Alert" : "Stable"}
                            trendType={summary.highRisk > 0 ? "down" : "up"}
                            subtitle="Immediate Action"
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
                        />
                        <SummaryCard 
                            title="Medium-Risk" 
                            value={summary.mediumRisk || 0}
                            trend="Warning"
                            trendType="neutral"
                            subtitle="Monitor Closely"
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                        />
                        <SummaryCard 
                            title="Low-Risk" 
                            value={summary.lowRisk || 0}
                            trend="Healthy"
                            trendType="up"
                            subtitle="On Track"
                            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                        />
                    </div>

                    {/* Chart section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Attendance vs Risk */}
                        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
                            <h3 className="text-base font-bold text-slate-300 mb-4 tracking-wider uppercase">Attendance Rate vs Risk</h3>
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={analytics.attendanceByRisk}>
                                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                                    <YAxis stroke="#64748b" fontSize={11} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f3f4f6' }} cursor={{ fill: 'rgba(139, 92, 246, 0.05)' }} />
                                    <Bar dataKey="Average Attendance" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Grade Distribution */}
                        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
                            <h3 className="text-base font-bold text-slate-300 mb-4 tracking-wider uppercase">Class Grade Distribution</h3>
                            <ResponsiveContainer width="100%" height={260}>
                                <PieChart>
                                    <Pie 
                                        data={analytics.gradeDistribution} 
                                        dataKey="value" 
                                        nameKey="name" 
                                        cx="50%" 
                                        cy="50%" 
                                        innerRadius={65}
                                        outerRadius={85} 
                                        paddingAngle={2}
                                        fill="#8884d8" 
                                        labelLine={false}
                                        label={({ name, percent }) => percent > 0.05 ? `${name}` : ''}
                                    >
                                        {analytics.gradeDistribution?.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f3f4f6' }} />
                                    <Legend verticalAlign="bottom" height={36} iconSize={8} iconType="circle" fontSize={10} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Student table overview */}
                    <StudentTable
                        students={filteredStudents}
                        onCounsel={handleCounsel}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        filter={filter}
                        setFilter={setFilter}
                        onViewProfile={setProfileStudentId}
                    />
                </div>

                {/* Dashboard Sidebar / Intelligence panel (1 col) */}
                <div className="space-y-8">
                    {/* Actionable Insights */}
                    <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
                        <h3 className="text-sm font-extrabold text-white tracking-widest uppercase border-b border-slate-800 pb-3 mb-4">
                            Actionable Insights
                        </h3>
                        {actionableInsights.length > 0 ? (
                            <ul className="space-y-4">
                                {actionableInsights.map((insight, idx) => {
                                    let iconColor = 'text-blue-400 bg-blue-500/10';
                                    if (insight.type === 'warning') iconColor = 'text-rose-400 bg-rose-500/10';
                                    if (insight.type === 'action') iconColor = 'text-amber-400 bg-amber-500/10';
                                    if (insight.type === 'success') iconColor = 'text-emerald-400 bg-emerald-500/10';

                                    return (
                                        <li key={idx} className="flex gap-3 items-start text-xs leading-relaxed text-slate-300">
                                            <div className={`p-1.5 rounded-lg flex-shrink-0 ${iconColor}`}>
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </div>
                                            <span>{insight.text}</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <p className="text-xs text-slate-500">No analytical insights calculated for today.</p>
                        )}
                    </div>

                    {/* Real-time Alerts Panel */}
                    <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
                        <h3 className="text-sm font-extrabold text-white tracking-widest uppercase border-b border-slate-800 pb-3 mb-4 flex justify-between items-center">
                            <span>Priority Alerts</span>
                            {priorityAlerts.length > 0 && (
                                <span className="h-4 w-4 bg-rose-600 text-[10px] text-white flex items-center justify-center font-bold rounded-full animate-bounce">
                                    {priorityAlerts.length}
                                </span>
                            )}
                        </h3>
                        {priorityAlerts.length > 0 ? (
                            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                                {priorityAlerts.map((alert) => (
                                    <div 
                                        key={alert.id}
                                        onClick={() => alert.studentId && setProfileStudentId(alert.studentId)}
                                        className={`p-3 rounded-lg border text-xs cursor-pointer hover:scale-[1.01] transition-transform ${
                                            alert.priority === 'high' 
                                                ? 'bg-rose-950/20 border-rose-500/20 text-rose-300' 
                                                : 'bg-amber-950/20 border-amber-500/20 text-amber-300'
                                        }`}
                                    >
                                        <div className="flex gap-2 items-center font-semibold mb-1">
                                            <span className={`h-1.5 w-1.5 rounded-full ${alert.priority === 'high' ? 'bg-rose-500' : 'bg-amber-500'}`}></span>
                                            <span className="uppercase tracking-wider text-[9px]">
                                                {alert.priority} Priority
                                            </span>
                                        </div>
                                        <p className="font-medium">{alert.text}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-6 text-slate-500 text-xs">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mx-auto text-slate-700 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                                All student metrics within parameters.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {selectedStudent && (
                <CounselingChatbot 
                    student={selectedStudent} 
                    onClose={handleCloseChatbot}
                    onStatusUpdate={updateCounselStatus}
                />
            )}

            {isGeneralChatbotOpen && (
                <CounselingChatbot
                    onClose={handleCloseGeneralChatbot}
                />
            )}
        </div>
    );
};

export default TeacherDashboard;
