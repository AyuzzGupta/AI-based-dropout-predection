import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { api } from '../services/api.js';

const PIE_COLORS = ['#EF4444', '#F97316', '#10B981'];
const GRADE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

const AnalyticsPage: React.FC = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await api.get('/classes');
        setClasses(data);
      } catch (err) {
        console.error('Failed to fetch classes for analytics dropdown:', err);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      try {
        let endpoint = '/analytics';
        if (selectedClass) {
          endpoint += `?classId=${selectedClass}`;
        }
        const data = await api.get(endpoint);
        setAnalytics(data);
      } catch (err) {
        console.error('Failed to fetch analytics statistics:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnalytics();
  }, [selectedClass]);

  if (isLoading && !analytics) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Academic Analytics</h1>
          <p className="text-sm text-slate-400 mt-1">Cross-reference class attendance metrics, score levels, and risk classifications.</p>
        </div>
        
        <div className="w-full sm:w-64 bg-slate-900 p-4 rounded-xl border border-slate-800/80">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Select Classroom</label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            <option value="">All Assigned Classes</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {analytics && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md text-center">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Classroom Enrolled Size</span>
            <span className="text-4xl font-extrabold text-white mt-2 block">{analytics.summary.totalStudents}</span>
          </div>
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md text-center">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Classroom Average Attendance</span>
            <span className="text-4xl font-extrabold text-cyan-400 mt-2 block">{analytics.summary.avgAttendance}%</span>
          </div>
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md text-center">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Classroom Average Score</span>
            <span className="text-4xl font-extrabold text-violet-400 mt-2 block">{analytics.summary.avgScore}%</span>
          </div>
        </div>
      )}

      {analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Attendance Rate vs Risk */}
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-lg lg:col-span-2">
            <h3 className="text-sm font-extrabold text-slate-300 uppercase tracking-wider mb-6">Attendance Rate vs Risk Level</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.attendanceByRisk}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#fff' }} />
                <Bar dataKey="Average Attendance" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Risk Distribution donut */}
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-lg">
            <h3 className="text-sm font-extrabold text-slate-300 uppercase tracking-wider mb-6">Dropout Risk Distribution</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={analytics.riskDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={3}
                  label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                >
                  {analytics.riskDistribution.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Grade Distribution */}
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-lg lg:col-span-3">
            <h3 className="text-sm font-extrabold text-slate-300 uppercase tracking-wider mb-6">Academic Grade Distribution</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.gradeDistribution}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#fff' }} />
                <Bar dataKey="value" fill="#38bdf8" radius={[4, 4, 0, 0]}>
                  {analytics.gradeDistribution.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={GRADE_COLORS[index % GRADE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
