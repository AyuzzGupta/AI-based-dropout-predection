import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';

const AttendanceTracking: React.FC = () => {
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [students, setStudents] = useState<any[]>([]);
  
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await api.get('/classes');
        setClasses(data);
        if (data.length > 0) setSelectedClassId(data[0]._id);
      } catch (err) {
        console.error('Failed to load classes checklist:', err);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    const fetchClassStudents = async () => {
      if (!selectedClassId) return;
      setIsLoading(true);
      setError('');
      setSuccess('');
      try {
        const classObj = await api.get('/classes');
        const activeClass = classObj.find((c: any) => c._id === selectedClassId);
        
        if (activeClass && activeClass.students) {
          setStudents(activeClass.students);
          
          const initialMap: Record<string, 'Present' | 'Absent' | 'Late'> = {};
          const existingLogs = await api.get(`/classes/${selectedClassId}/attendance?date=${date}`);
          
          activeClass.students.forEach((s: any) => {
            const logged = existingLogs.find((l: any) => l.studentId?._id === s._id);
            initialMap[s._id] = logged ? logged.status : 'Present';
          });
          
          setAttendanceMap(initialMap);
        }
      } catch (err) {
        console.error('Failed to load classroom roster:', err);
        setError('Failed to load students for this class.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchClassStudents();
  }, [selectedClassId, date]);

  const handleStatusChange = (studentId: string, status: 'Present' | 'Absent' | 'Late') => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setIsLoading(true);
    
    const records = Object.entries(attendanceMap).map(([studentId, status]) => ({
      studentId,
      status,
    }));

    try {
      await api.post(`/classes/${selectedClassId}/attendance`, {
        date,
        attendanceRecords: records,
      });
      setSuccess('Attendance logs recorded and synchronized successfully!');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to submit class attendance logs.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Attendance Registry</h1>
        <p className="text-sm text-slate-400 mt-1">Mark daily attendance rosters. Student parameters synchronize automatically on save.</p>
      </header>

      {/* Select Box Bar */}
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md flex flex-col sm:flex-row gap-6 items-end">
        <div className="flex-1 w-full">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Select Classroom</label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full bg-slate-850 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
          >
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="w-full sm:w-64">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Entry Date</label>
          <input
            type="date"
            value={date}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-slate-850 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
          />
        </div>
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

      {/* Student List */}
      {students.length > 0 ? (
        <div className="bg-slate-900 rounded-xl border border-slate-800/80 shadow-lg overflow-hidden">
          <div className="p-6 border-b border-slate-800/50 bg-slate-950/10 flex justify-between items-center">
            <h3 className="text-base font-bold text-slate-200">Mark Attendance Roster</h3>
            <button
              onClick={() => {
                const updated: Record<string, 'Present'> = {};
                students.forEach(s => updated[s._id] = 'Present');
                setAttendanceMap(prev => ({ ...prev, ...updated }));
              }}
              className="text-xs text-cyan-400 hover:underline font-semibold"
            >
              Reset All to Present
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-slate-950/10 text-slate-400 border-b border-slate-800 font-bold uppercase text-[10px] tracking-wider">
                  <th className="p-4">Student ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Compliance Cache</th>
                  <th className="p-4 text-center">Status Selection</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {students.map((s) => (
                  <tr key={s._id} className="hover:bg-slate-850/10">
                    <td className="p-4 font-mono text-xs text-cyan-400 font-semibold">{s.studentId}</td>
                    <td className="p-4 font-bold text-white">{s.name}</td>
                    <td className="p-4 text-xs text-slate-400">{s.attendanceRate}% average</td>
                    <td className="p-4">
                      <div className="flex justify-center gap-1.5 max-w-xs mx-auto">
                        <button
                          onClick={() => handleStatusChange(s._id, 'Present')}
                          className={`flex-1 py-1 px-3 rounded-lg text-xs font-bold transition-all border ${
                            attendanceMap[s._id] === 'Present'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow'
                              : 'bg-slate-850 text-slate-400 border-slate-700/60 hover:bg-slate-800'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          onClick={() => handleStatusChange(s._id, 'Absent')}
                          className={`flex-1 py-1 px-3 rounded-lg text-xs font-bold transition-all border ${
                            attendanceMap[s._id] === 'Absent'
                              ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 shadow'
                              : 'bg-slate-850 text-slate-400 border-slate-700/60 hover:bg-slate-800'
                          }`}
                        >
                          Absent
                        </button>
                        <button
                          onClick={() => handleStatusChange(s._id, 'Late')}
                          className={`flex-1 py-1 px-3 rounded-lg text-xs font-bold transition-all border ${
                            attendanceMap[s._id] === 'Late'
                              ? 'bg-amber-500/20 text-yellow-400 border-amber-500/30 shadow'
                              : 'bg-slate-850 text-slate-400 border-slate-700/60 hover:bg-slate-800'
                          }`}
                        >
                          Late
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-6 bg-slate-950/20 border-t border-slate-800/80 flex justify-end">
            <button
              onClick={handleSave}
              disabled={isLoading}
              className="bg-violet-600 hover:bg-violet-750 text-white font-bold py-2.5 px-6 rounded-lg text-sm transition-all shadow hover:shadow-violet-600/10"
            >
              {isLoading ? 'Saving records...' : 'Save Attendance'}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 p-8 rounded-xl border border-slate-800/80 text-center text-slate-500 text-sm">
          Select a classroom from the dropdown to load student listings.
        </div>
      )}
    </div>
  );
};

export default AttendanceTracking;
