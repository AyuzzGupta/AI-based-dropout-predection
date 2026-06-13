import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';
import SummaryCard from '../components/SummaryCard.js';
import CounselingChatbot from '../components/CounselingChatbot.js';

interface Goal {
  id: string;
  text: string;
  completed: boolean;
}

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  
  // Milestone Goal Tracking
  const [goals, setGoals] = useState<Goal[]>([
    { id: '1', text: 'Maintain weekly attendance above 85%', completed: false },
    { id: '2', text: 'Resolve pending fees balances', completed: false },
    { id: '3', text: 'Attend upcoming Mathematics tutorial session', completed: false },
  ]);
  const [newGoalText, setNewGoalText] = useState('');

  useEffect(() => {
    const fetchStudentDashboard = async () => {
      try {
        const res = await api.get('/dashboard/summary');
        setData(res);
        
        // Update goals completed state based on metrics if needed
        if (res.metrics) {
          setGoals(prev => prev.map(g => {
            if (g.id === '1' && res.metrics.attendanceRate >= 85) return { ...g, completed: true };
            if (g.id === '2' && res.metrics.feesDueDays === 0) return { ...g, completed: true };
            return g;
          }));
        }
      } catch (err) {
        console.error('Failed to load student dashboard stats:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStudentDashboard();
  }, []);

  const handleToggleGoal = (id: string) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    setGoals(prev => [
      ...prev,
      { id: Date.now().toString(), text: newGoalText.trim(), completed: false }
    ]);
    setNewGoalText('');
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-red-400 font-semibold">Error: Could not retrieve student record profile.</p>
      </div>
    );
  }

  const { student, metrics, classComparison, attendanceCounts } = data;

  const comparisonChartData = [
    { name: 'My Average', Score: classComparison.studentAvgScore, fill: '#818cf8' },
    { name: 'Class Average', Score: classComparison.classAvgScore, fill: '#475569' },
  ];

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'High': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'Medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  const getMotivationalQuote = (level: string) => {
    if (level === 'High') {
      return "Every step counts. Let's work together with your advisors to boost your attendance and get back on track!";
    }
    if (level === 'Medium') {
      return "You are close to your goals! A small extra focus on test scores and attendance will set you up for great results.";
    }
    return "Fantastic standing! Keep up the excellent work and maintain your strong study routines.";
  };

  // SVG Circular Attendance Ring Calculations
  const radius = 55;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (metrics.attendanceRate / 100) * circumference;

  const getCircularColor = (rate: number) => {
    if (rate < 75) return '#f43f5e'; // Rose 500
    if (rate < 85) return '#f59e0b'; // Amber 500
    return '#10b981'; // Emerald 500
  };

  return (
    <div className="space-y-8">
      {/* SaaS Welcome Banner */}
      <div className="bg-gradient-to-r from-violet-900/40 via-indigo-900/35 to-slate-900 p-6 md:p-8 rounded-2xl border border-slate-800/80 shadow-lg flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Welcome Back, {student.name}!</h1>
            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getRiskColor(metrics.riskLevel)}`}>
              {metrics.riskLevel} Risk Profile
            </span>
          </div>
          <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
            {getMotivationalQuote(metrics.riskLevel)}
          </p>
        </div>
        
        <div className="text-right text-xs text-slate-400 bg-slate-950/20 p-3 rounded-lg border border-slate-800">
          <span className="block font-semibold text-slate-200">Classroom: {student.classId?.name || 'Unassigned'}</span>
          <span className="block mt-1">Student ID: {student.studentId}</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          title="Attendance Rate" 
          value={`${metrics.attendanceRate}%`} 
          trend="Compliance"
          trendType={metrics.attendanceRate >= 85 ? 'up' : 'down'}
          subtitle={metrics.attendanceRate >= 85 ? 'Standard Met' : 'Action Needed'}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
        />
        <SummaryCard 
          title="Grade Average" 
          value={`${metrics.avgScore}%`} 
          trend="Performance"
          trendType={metrics.avgScore >= 75 ? 'up' : 'neutral'}
          subtitle="Exam Scores"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>}
        />
        <SummaryCard 
          title="Exam Attempts" 
          value={metrics.attempts} 
          trend="Attempts"
          trendType="neutral"
          subtitle="Tests Taken"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
        />
        <SummaryCard 
          title="Unpaid Balances" 
          value={`${metrics.feesDueDays} Days`} 
          trend="Financial"
          trendType={metrics.feesDueDays > 0 ? 'down' : 'up'}
          subtitle={metrics.feesDueDays > 0 ? 'Overdue balance' : 'Cleared'}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M12 16v1" /></svg>}
        />
      </div>

      {/* Main grids split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Visual progress column (2 cols) */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {/* Visual Attendance Ring Card */}
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md flex flex-col items-center justify-center text-center">
              <h3 className="text-sm font-extrabold text-slate-300 uppercase tracking-wider mb-6 w-full text-left">
                Attendance Standing
              </h3>
              
              <div className="relative h-36 w-36 flex items-center justify-center">
                <svg className="h-full w-full transform -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r={radius} fill="transparent" stroke="#1e293b" strokeWidth="8" />
                  <circle 
                    cx="60" 
                    cy="60" 
                    r={radius} 
                    fill="transparent" 
                    stroke={getCircularColor(metrics.attendanceRate)} 
                    strokeWidth="8" 
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-black text-white">{metrics.attendanceRate}%</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-0.5">Rate</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-6 max-w-xs leading-relaxed">
                Attendance is calculated daily. Make sure to log present to avoid warning statuses.
              </p>
            </div>

            {/* Score Comparison Bar Chart */}
            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
              <h3 className="text-sm font-extrabold text-slate-300 uppercase tracking-wider mb-6">
                Grade Comparison
              </h3>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={comparisonChartData}>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#fff' }} />
                  <Bar dataKey="Score" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-xs text-slate-400 mt-6 leading-relaxed">
                Comparison showing your average grade vs overall class average scores.
              </p>
            </div>
          </div>

          {/* AI study recommendations */}
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
            <h3 className="text-sm font-extrabold text-white tracking-widest uppercase border-b border-slate-800 pb-3 mb-4">
              AI Action Recommendations
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-950/40 p-4 rounded-lg border border-slate-800/50 flex gap-3">
                <div className="p-2 bg-violet-500/10 rounded-lg text-violet-400 h-fit">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253" /></svg>
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Focus on Weak Scores</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">Use the student chatbot to generate tailored study worksheets for assessments with scores below 60%.</p>
                </div>
              </div>

              <div className="bg-slate-950/40 p-4 rounded-lg border border-slate-800/50 flex gap-3">
                <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400 h-fit">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" /></svg>
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">Schedule Advising</span>
                  <p className="text-[11px] text-slate-400 mt-0.5">Start an advising dialogue session below to outline study goals and share progress maps with teachers.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Milestone Goal Tracking Column (1 col) */}
        <div className="space-y-8">
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
            <h3 className="text-sm font-extrabold text-white tracking-widest uppercase border-b border-slate-800 pb-3 mb-4">
              My Milestone Goals
            </h3>
            
            <form onSubmit={handleAddGoal} className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Set new milestone..."
                value={newGoalText}
                onChange={(e) => setNewGoalText(e.target.value)}
                className="flex-1 bg-slate-850 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-violet-600 hover:bg-violet-750 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors"
              >
                Add
              </button>
            </form>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {goals.map((goal) => (
                <div 
                  key={goal.id}
                  onClick={() => handleToggleGoal(goal.id)}
                  className={`p-3 rounded-lg border flex gap-3 items-center cursor-pointer transition-all ${
                    goal.completed 
                      ? 'bg-slate-950/20 border-slate-800 text-slate-500 line-through' 
                      : 'bg-slate-850/40 border-slate-800 text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className={`h-4.5 w-4.5 rounded border flex items-center justify-center flex-shrink-0 ${
                    goal.completed 
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400' 
                      : 'border-slate-600'
                  }`}>
                    {goal.completed && (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <span className="text-xs font-medium leading-tight">{goal.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md text-center">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">AI counseling portal</h4>
            <button
              onClick={() => setIsAIChatOpen(true)}
              className="w-full bg-gradient-to-tr from-violet-600 to-indigo-500 hover:from-violet-750 hover:to-indigo-600 text-white font-bold py-2.5 px-4 rounded-lg text-xs shadow-lg shadow-violet-600/10 transition-all"
            >
              Start Chat Conversation
            </button>
          </div>
        </div>

      </div>

      {isAIChatOpen && (
        <CounselingChatbot
          student={student}
          onClose={() => setIsAIChatOpen(false)}
        />
      )}
    </div>
  );
};

export default StudentDashboard;
