import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import SummaryCard from '../components/SummaryCard.js';
import CounselingChatbot from '../components/CounselingChatbot.js';

interface StudentProfileProps {
  studentId?: string;
  onBack?: () => void;
}

const StudentProfile: React.FC<StudentProfileProps> = ({ studentId, onBack }) => {
  const { user } = useAuth();
  const targetId = studentId || (user?.role === 'student' ? user.referenceId : '');
  
  const [profileData, setProfileData] = useState<any>(null);
  const [studentsList, setStudentsList] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>(targetId);
  const [isLoading, setIsLoading] = useState(true);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);

  useEffect(() => {
    const fetchStudents = async () => {
      if (user?.role !== 'student' && !studentId) {
        try {
          const list = await api.get('/students');
          setStudentsList(list);
          if (list.length > 0) setSelectedStudentId(list[0]._id);
        } catch (err) {
          console.error('Failed to load student lists:', err);
        }
      }
    };
    fetchStudents();
  }, [user, studentId]);

  useEffect(() => {
    const fetchProfileDetails = async () => {
      if (!selectedStudentId) return;
      setIsLoading(true);
      try {
        const details = await api.get(`/students/${selectedStudentId}`);
        setProfileData(details);
      } catch (err) {
        console.error('Failed to load student profile dossier:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfileDetails();
  }, [selectedStudentId]);

  if (!selectedStudentId && user?.role !== 'student') {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-cyan-400">Student Profile Inspect</h1>
        <p className="text-slate-400 text-sm">Select a student from the classroom roster to review records.</p>
        <div className="w-64">
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white"
          >
            <option value="">Choose Student...</option>
            {studentsList.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.studentId})
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="text-center py-8">
        <p className="text-red-400 font-semibold">Student profile data could not be retrieved.</p>
      </div>
    );
  }

  const { student, grades, attendance, predictions } = profileData;

  const getRiskPillColor = (level: string) => {
    switch (level) {
      case 'High': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      case 'Medium': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400';
    if (score >= 70) return 'text-cyan-400';
    if (score >= 50) return 'text-amber-400';
    return 'text-rose-400';
  };

  const getInitials = (fullName: string) => {
    const parts = fullName.split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return fullName.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-8">
      {/* Dossier Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-4">
          {onBack && (
            <button 
              onClick={onBack} 
              className="p-2 border border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-all"
              title="Back to Dashboard"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
          )}
          
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-lg text-slate-200 shadow-md">
              {getInitials(student.name)}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-white tracking-tight">{student.name}</h1>
                <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getRiskPillColor(student.riskLevel)}`}>
                  {student.riskLevel} Risk
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">ID: <span className="font-mono text-slate-300">{student.studentId}</span> | Course: {student.classId?.name || 'Unassigned'}</p>
            </div>
          </div>
        </div>

        {user?.role !== 'student' && (
          <button
            onClick={() => setIsAIChatOpen(true)}
            className="bg-violet-600 hover:bg-violet-750 text-white font-bold py-2.5 px-5 rounded-lg shadow-lg hover:shadow-violet-600/10 transition-all flex items-center gap-2 text-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            Consult AI Advisor
          </button>
        )}
      </header>

      {/* Inspect Dropdown */}
      {user?.role !== 'student' && !studentId && studentsList.length > 0 && (
        <div className="w-64 bg-slate-900 p-4 rounded-xl border border-slate-800/85">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Select another student</label>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700/80 rounded-lg p-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            {studentsList.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.studentId})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Dossier Body Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Dossier Details (1 col) */}
        <div className="space-y-6">
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-800 pb-2.5">
              Personal Dossier
            </h3>
            <div className="space-y-3.5">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Email Address</span>
                <span className="text-xs font-medium text-slate-200">{student.email}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Parent Contact</span>
                <span className="text-xs font-medium text-slate-200">{student.parentContact || 'Not Available'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Admission Date</span>
                <span className="text-xs font-medium text-slate-200">{new Date(student.admissionDate).toLocaleDateString()}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Counseling Status</span>
                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 border ${student.counselStatus === 'Done' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'}`}>
                  {student.counselStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Metrics Summary ring caches */}
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest border-b border-slate-800 pb-2.5">
              Academic Parameters
            </h3>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-slate-950/20 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] font-semibold text-slate-500 block">Attendance</span>
                <span className="text-lg font-extrabold text-cyan-400 block mt-1">{student.attendanceRate}%</span>
              </div>
              <div className="bg-slate-950/20 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] font-semibold text-slate-500 block">Average</span>
                <span className="text-lg font-extrabold text-violet-400 block mt-1">{student.avgScore}%</span>
              </div>
              <div className="bg-slate-950/20 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] font-semibold text-slate-500 block">Fees Overdue</span>
                <span className="text-lg font-extrabold text-amber-500 block mt-1">{student.feesDueDays}d</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Dossier Logs (2 cols) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Assessment grades */}
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
            <h3 className="text-sm font-extrabold text-white tracking-widest uppercase border-b border-slate-800 pb-3 mb-4">
              Academic Grades history
            </h3>
            {grades.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800/60 font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-2.5 pr-2">Subject</th>
                      <th className="py-2.5 px-2">Assessment Name</th>
                      <th className="py-2.5 px-2">Academic Term</th>
                      <th className="py-2.5 pl-2 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    {grades.map((g: any) => (
                      <tr key={g._id} className="hover:bg-slate-850/10">
                        <td className="py-3 pr-2 font-bold text-white">{g.subject}</td>
                        <td className="py-3 px-2 text-slate-300">{g.assessmentName}</td>
                        <td className="py-3 px-2 text-slate-400 text-xs">{g.term}</td>
                        <td className={`py-3 pl-2 text-right font-bold font-mono ${getScoreColor(g.score)}`}>
                          {g.score}/{g.maxScore}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-slate-500 text-xs py-2">No academic score records logged for this student.</p>
            )}
          </div>

          {/* Attendance logs */}
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md">
            <h3 className="text-sm font-extrabold text-white tracking-widest uppercase border-b border-slate-800 pb-3 mb-4">
              Historical Attendance Registry Entries
            </h3>
            {attendance.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto pr-1">
                {attendance.map((a: any) => (
                  <div key={a._id} className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80 text-center">
                    <span className="text-[9px] text-slate-500 font-semibold block">{new Date(a.date).toLocaleDateString()}</span>
                    <span className={`text-xs font-bold block mt-1.5 ${
                      a.status === 'Present' 
                        ? 'text-emerald-400' 
                        : a.status === 'Absent' 
                          ? 'text-rose-400' 
                          : 'text-amber-400'
                    }`}>
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-xs py-2">No attendance registry history logged.</p>
            )}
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

export default StudentProfile;
