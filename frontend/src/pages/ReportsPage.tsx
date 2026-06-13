import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';

const ReportsPage: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [reportType, setReportType] = useState<'DropoutRisk' | 'Performance' | 'Attendance'>('DropoutRisk');
  const [isLoading, setIsLoading] = useState(true);
  const [generatedReport, setGeneratedReport] = useState<any>(null);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const data = await api.get('/students');
        setStudents(data);
      } catch (err) {
        console.error('Failed to load students for reports:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const handleGenerateReport = () => {
    setIsLoading(true);
    let title = '';
    let headers: string[] = [];
    let rows: any[] = [];
    const timestamp = new Date().toLocaleString();

    if (reportType === 'DropoutRisk') {
      title = 'Student Dropout Risk Assessment Report';
      headers = ['Student ID', 'Name', 'Attendance Rate', 'Grade Average', 'Fees Overdue', 'Risk Level', 'Counseling Status'];
      rows = students.map((s) => [
        s.studentId,
        s.name,
        `${s.attendanceRate}%`,
        `${s.avgScore}%`,
        `${s.feesDueDays} days`,
        s.riskLevel,
        s.counselStatus,
      ]);
    } else if (reportType === 'Performance') {
      title = 'Student Academic Grade Performance Audit';
      headers = ['Student ID', 'Name', 'Grade average', 'Attempts', 'Audit Tier'];
      rows = students.map((s) => {
        let tier = 'Excellent (A)';
        if (s.avgScore < 60) tier = 'Failing (F)';
        else if (s.avgScore < 70) tier = 'Needs Support (D)';
        else if (s.avgScore < 80) tier = 'Satisfactory (C)';
        else if (s.avgScore < 90) tier = 'Good (B)';

        return [s.studentId, s.name, `${s.avgScore}%`, s.attempts, tier];
      });
    } else {
      title = 'Class Attendance Compliance Report';
      headers = ['Student ID', 'Name', 'Attendance Rate', 'Compliance Status'];
      rows = students.map((s) => {
        const compliance = s.attendanceRate >= 85 ? 'Compliant' : 'At Risk (<85%)';
        return [s.studentId, s.name, `${s.attendanceRate}%`, compliance];
      });
    }

    setGeneratedReport({
      title,
      type: reportType,
      generatedAt: timestamp,
      headers,
      rows,
    });
    setIsLoading(false);
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading && students.length === 0) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-200px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 print:bg-white print:text-black">
      <header className="print:hidden">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Report Auditor</h1>
        <p className="text-sm text-slate-400 mt-1">Compile, download, or print school-wide dropout risk alerts and academic metrics.</p>
      </header>

      {/* Control Block */}
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-800/80 shadow-md flex flex-col sm:flex-row gap-6 items-end print:hidden">
        <div className="flex-1 w-full">
          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5 tracking-wider">Select Report Template</label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value as any)}
            className="w-full bg-slate-800 border border-slate-700/80 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
          >
            <option value="DropoutRisk">Dropout Risk Assessment Report</option>
            <option value="Performance">Academic Grade Audit</option>
            <option value="Attendance">Attendance Compliance Report</option>
          </select>
        </div>

        <button
          onClick={handleGenerateReport}
          className="bg-violet-600 hover:bg-violet-755 text-white font-bold py-2 px-6 rounded-lg text-sm w-full sm:w-auto shadow hover:shadow-violet-600/10 transition-colors"
        >
          Generate Report
        </button>
      </div>

      {/* Render Generated Report */}
      {generatedReport ? (
        <div className="bg-slate-900 p-6 sm:p-8 rounded-xl border border-slate-800/80 shadow-lg print:border-none print:shadow-none print:bg-white">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800 print:border-slate-300">
            <div>
              <h2 className="text-xl font-bold text-white print:text-black">{generatedReport.title}</h2>
              <span className="text-xs text-slate-500 block mt-1">Compiled: {generatedReport.generatedAt}</span>
            </div>
            <button
              onClick={handlePrint}
              className="bg-cyan-600 hover:bg-cyan-750 text-white font-bold py-1.5 px-4 rounded-lg text-xs shadow hover:shadow-cyan-600/10 transition-colors print:hidden"
            >
              Export/Print PDF
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300 print:text-black border-collapse">
              <thead>
                <tr className="border-b border-slate-800 print:border-slate-300 text-slate-400 print:text-slate-600 font-bold uppercase tracking-wider">
                  {generatedReport.headers.map((h: string, idx: number) => (
                    <th key={idx} className="py-2.5 px-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 print:divide-slate-200">
                {generatedReport.rows.map((row: any[], rowIdx: number) => (
                  <tr key={rowIdx} className="hover:bg-slate-850/10">
                    {row.map((cell: any, cellIdx: number) => {
                      const isRiskCell = cell === 'High' || cell === 'Medium' || cell === 'Low';
                      let riskStyle = '';
                      if (isRiskCell) {
                        riskStyle = cell === 'High' ? 'text-red-400 font-bold' : cell === 'Medium' ? 'text-orange-400 font-bold' : 'text-green-400 font-bold';
                      }
                      return (
                        <td key={cellIdx} className={`py-3 px-3 ${riskStyle}`}>
                          {cell}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 p-8 rounded-xl border border-slate-800/80 text-center text-slate-500 text-sm print:hidden">
          Configure a template above and click "Generate Report".
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
