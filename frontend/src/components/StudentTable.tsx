import React from 'react';
import { Student, RiskLevel, CounselStatus } from '../types.js';

interface StudentTableProps {
    students: Student[];
    onCounsel: (student: Student) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    filter: RiskLevel | 'all';
    setFilter: (filter: RiskLevel | 'all') => void;
    onViewProfile?: (studentId: string) => void; // Optional extension for deep-linking profiles
}

const riskPillMap: Record<RiskLevel, string> = {
    [RiskLevel.Low]: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15',
    [RiskLevel.Medium]: 'bg-amber-500/10 text-amber-400 border border-amber-500/15',
    [RiskLevel.High]: 'bg-rose-500/10 text-rose-400 border border-rose-500/15',
};

const statusPillMap: Record<CounselStatus, string> = {
    [CounselStatus.Pending]: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/15',
    [CounselStatus.Done]: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/15',
};

const StudentTable: React.FC<StudentTableProps> = ({ 
    students, 
    onCounsel, 
    searchQuery, 
    setSearchQuery, 
    filter, 
    setFilter,
    onViewProfile
}) => {
    
    // Renders visual progress bars for student attendance percentages
    const renderAttendanceBar = (rate: number) => {
        let barColor = 'bg-emerald-500';
        if (rate < 75) barColor = 'bg-rose-500';
        else if (rate < 85) barColor = 'bg-amber-500';

        return (
            <div className="flex items-center gap-3">
                <span className="w-10 text-xs font-bold text-slate-300">{rate}%</span>
                <div className="w-24 bg-slate-700 h-1.5 rounded-full overflow-hidden hidden sm:block">
                    <div className={`${barColor} h-full rounded-full`} style={{ width: `${rate}%` }} />
                </div>
            </div>
        );
    };

    const getInitials = (fullName: string) => {
        const parts = fullName.split(' ');
        if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        return fullName.slice(0, 2).toUpperCase();
    };

    return (
        <div className="bg-slate-900 border border-slate-800/80 rounded-xl shadow-lg overflow-hidden">
            {/* Table Header Controls */}
            <div className="p-6 border-b border-slate-800/50 bg-slate-950/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h3 className="text-lg font-bold text-white">Student Roster</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Filter, monitor risk alerts, and initiate AI conversations.</p>
                </div>

                <div className="flex w-full sm:w-auto items-center gap-3 self-stretch sm:self-auto">
                    <div className="relative flex-1 sm:w-64">
                        <input
                            type="text"
                            placeholder="Search student..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-800 border border-slate-700/80 rounded-lg py-2 pl-9 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5 absolute left-3 top-3 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value as RiskLevel | 'all')}
                        className="bg-slate-800 border border-slate-700/80 text-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-500"
                    >
                        <option value="all">All Risk Levels</option>
                        <option value={RiskLevel.High}>High Risk</option>
                        <option value={RiskLevel.Medium}>Medium Risk</option>
                        <option value={RiskLevel.Low}>Low Risk</option>
                    </select>
                </div>
            </div>

            {/* Table View */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-slate-800 text-xs font-bold text-slate-400 uppercase bg-slate-950/10">
                            <th className="p-4">Student</th>
                            <th className="p-4">ID</th>
                            <th className="p-4">Attendance</th>
                            <th className="p-4">Grade Score</th>
                            <th className="p-4">Risk Factor</th>
                            <th className="p-4 text-center">Counseling</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-sm">
                        {students.map((student) => (
                            <tr key={student._id} className="hover:bg-slate-800/20 transition-colors">
                                {/* Student Info with Avatar */}
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="h-9 w-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-300 border border-slate-700/50">
                                            {getInitials(student.name)}
                                        </div>
                                        <div>
                                            <span 
                                                onClick={() => onViewProfile && onViewProfile(student._id)}
                                                className={`font-semibold text-slate-200 block ${onViewProfile ? 'hover:text-cyan-400 hover:underline cursor-pointer' : ''}`}
                                            >
                                                {student.name}
                                            </span>
                                            <span className="text-xs text-slate-500 block truncate max-w-[150px]">{student.email}</span>
                                        </div>
                                    </div>
                                </td>
                                
                                <td className="p-4 font-mono text-xs text-slate-400">{student.studentId}</td>
                                
                                <td className="p-4">{renderAttendanceBar(student.attendanceRate)}</td>
                                
                                <td className="p-4 font-bold text-violet-400">{student.avgScore}%</td>
                                
                                <td className="p-4">
                                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase tracking-wider ${riskPillMap[student.riskLevel]}`}>
                                        {student.riskLevel}
                                    </span>
                                </td>
                                
                                <td className="p-4 text-center">
                                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusPillMap[student.counselStatus]}`}>
                                        {student.counselStatus}
                                    </span>
                                </td>
                                
                                {/* Quick actions */}
                                <td className="p-4 text-right">
                                    <div className="flex justify-end items-center gap-2">
                                        {onViewProfile && (
                                            <button
                                                onClick={() => onViewProfile(student._id)}
                                                className="border border-slate-700 hover:border-slate-600 bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white font-medium py-1 px-3 rounded text-xs transition-colors"
                                            >
                                                Profile
                                            </button>
                                        )}
                                        <button
                                            onClick={() => onCounsel(student)}
                                            className="bg-violet-600 hover:bg-violet-750 text-white font-bold py-1 px-3 rounded text-xs shadow hover:shadow-violet-600/10 transition-all"
                                        >
                                            Counsel
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {students.length === 0 && (
                    <div className="p-8 text-center text-slate-500">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto text-slate-600 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <p className="text-sm">No students match your filter settings.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentTable;
