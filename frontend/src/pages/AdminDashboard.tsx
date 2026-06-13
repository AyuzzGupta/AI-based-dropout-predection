import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import SummaryCard from '../components/SummaryCard.js';

const AdminDashboard: React.FC = () => {
  const [summary, setSummary] = useState<any>({ totalStudents: 0, totalTeachers: 0, totalClasses: 0, highRisk: 0, mediumRisk: 0, lowRisk: 0 });
  const [teachers, setTeachers] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Forms states
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherEmail, setNewTeacherEmail] = useState('');
  const [newTeacherEmpId, setNewTeacherEmpId] = useState('');
  const [newTeacherDept, setNewTeacherDept] = useState('');

  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('');
  const [newClassTeacher, setNewClassTeacher] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadAdminData = async () => {
    try {
      const [summaryRes, teachersRes, classesRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/teachers'),
        api.get('/classes')
      ]);
      setSummary(summaryRes.metrics || {});
      setTeachers(teachersRes);
      setClasses(classesRes);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/teachers', {
        name: newTeacherName,
        email: newTeacherEmail,
        employeeId: newTeacherEmpId,
        department: newTeacherDept,
      });

      await api.post('/auth/register', {
        name: newTeacherName,
        email: newTeacherEmail,
        password: 'password123',
        role: 'teacher',
        employeeId: newTeacherEmpId,
        department: newTeacherDept,
      });

      setSuccess(`Teacher ${newTeacherName} registered successfully! Default password is 'password123'.`);
      setNewTeacherName('');
      setNewTeacherEmail('');
      setNewTeacherEmpId('');
      setNewTeacherDept('');
      loadAdminData();
    } catch (err: any) {
      setError(err.message || 'Failed to create teacher.');
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/classes', {
        name: newClassName,
        gradeLevel: newClassGrade,
        academicYear: new Date().getFullYear().toString(),
        classTeacherId: newClassTeacher,
      });
      setSuccess(`Class ${newClassName} created successfully!`);
      setNewClassName('');
      setNewClassGrade('');
      setNewClassTeacher('');
      loadAdminData();
    } catch (err: any) {
      setError(err.message || 'Failed to create class.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Control Panel</h1>
        <p className="text-sm text-slate-400 mt-1">Manage institutional departments, teacher profiles, and classroom allocations.</p>
      </header>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          title="Total Students" 
          value={summary.totalStudents || 0} 
          trend="Registered"
          trendType="neutral"
          subtitle="Active Roster"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <SummaryCard 
          title="Total Classes" 
          value={summary.totalClasses || 0} 
          trend="Allocations"
          trendType="neutral"
          subtitle="Course Sections"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>}
        />
        <SummaryCard 
          title="Assigned Teachers" 
          value={summary.totalTeachers || 0} 
          trend="Staff"
          trendType="neutral"
          subtitle="Active Faculty"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
        />
        <SummaryCard 
          title="High-Risk Warnings" 
          value={summary.highRisk || 0} 
          trend={summary.highRisk > 0 ? "Action" : "Clear"}
          trendType={summary.highRisk > 0 ? "down" : "up"}
          subtitle="Dropout Risks"
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
        />
      </div>

      {success && (
        <div className="bg-emerald-950/20 border border-emerald-500/20 p-4 rounded-xl text-emerald-400 text-sm">
          {success}
        </div>
      )}

      {error && (
        <div className="bg-rose-950/20 border border-rose-500/20 p-4 rounded-xl text-rose-400 text-sm">
          {error}
        </div>
      )}

      {/* Forms Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Create Teacher Profile */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md space-y-5">
          <h3 className="text-base font-extrabold text-slate-200 tracking-wider uppercase border-b border-slate-800 pb-3">
            Add Teacher Profile
          </h3>
          <form onSubmit={handleCreateTeacher} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Teacher Name</label>
                <input
                  type="text"
                  required
                  value={newTeacherName}
                  onChange={(e) => setNewTeacherName(e.target.value)}
                  className="w-full bg-slate-850 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  placeholder="Mr. Verma"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  value={newTeacherEmail}
                  onChange={(e) => setNewTeacherEmail(e.target.value)}
                  className="w-full bg-slate-850 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  placeholder="verma@example.com"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Employee ID</label>
                <input
                  type="text"
                  required
                  value={newTeacherEmpId}
                  onChange={(e) => setNewTeacherEmpId(e.target.value)}
                  className="w-full bg-slate-850 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  placeholder="e.g., T104"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Department</label>
                <input
                  type="text"
                  value={newTeacherDept}
                  onChange={(e) => setNewTeacherDept(e.target.value)}
                  className="w-full bg-slate-850 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  placeholder="Physics"
                />
              </div>
            </div>
            <button
              type="submit"
              className="bg-violet-600 hover:bg-violet-750 text-white font-bold py-2.5 px-4 rounded-lg text-sm w-full shadow hover:shadow-violet-600/10 transition-colors"
            >
              Add & Register Teacher
            </button>
          </form>
        </div>

        {/* Create Class Profile */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md space-y-5">
          <h3 className="text-base font-extrabold text-slate-200 tracking-wider uppercase border-b border-slate-800 pb-3">
            Create New Class
          </h3>
          <form onSubmit={handleCreateClass} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Class Name</label>
              <input
                type="text"
                required
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                className="w-full bg-slate-850 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="Class 10B"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Grade Level</label>
                <input
                  type="text"
                  required
                  value={newClassGrade}
                  onChange={(e) => setNewClassGrade(e.target.value)}
                  className="w-full bg-slate-850 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  placeholder="10"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Class Teacher</label>
                <select
                  required
                  value={newClassTeacher}
                  onChange={(e) => setNewClassTeacher(e.target.value)}
                  className="w-full bg-slate-850 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  <option value="">Select a Teacher</option>
                  {teachers.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name} ({t.employeeId})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="bg-cyan-600 hover:bg-cyan-750 text-white font-bold py-2.5 px-4 rounded-lg text-sm w-full shadow hover:shadow-cyan-600/10 transition-colors"
            >
              Add Class Section
            </button>
          </form>
        </div>
      </div>

      {/* Overview Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Classes Table */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
          <h3 className="text-base font-extrabold text-white tracking-widest uppercase border-b border-slate-800 pb-3 mb-4">
            Class Allocations
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800/60 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3 pr-2">Class</th>
                  <th className="py-3 px-2">Teacher</th>
                  <th className="py-3 pl-2 text-right">Roster Size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {classes.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-800/10">
                    <td className="py-3 pr-2 font-bold text-white">{c.name}</td>
                    <td className="py-3 px-2 text-slate-300">{c.classTeacher?.name || 'Unassigned'}</td>
                    <td className="py-3 pl-2 text-right font-mono text-cyan-400 font-bold">{c.students?.length || 0} students</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Teachers Table */}
        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
          <h3 className="text-base font-extrabold text-white tracking-widest uppercase border-b border-slate-800 pb-3 mb-4">
            Faculty Directory
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800/60 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3 pr-2">Employee ID</th>
                  <th className="py-3 px-2">Teacher</th>
                  <th className="py-3 pl-2 text-right">Department</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {teachers.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-800/10">
                    <td className="py-3 pr-2 font-mono text-cyan-400 font-bold">{t.employeeId}</td>
                    <td className="py-3 px-2 font-semibold text-white">{t.name}</td>
                    <td className="py-3 pl-2 text-right text-slate-400">{t.department || 'General'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
