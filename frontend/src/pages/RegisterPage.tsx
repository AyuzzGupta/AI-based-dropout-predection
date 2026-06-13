import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../services/api.js';

interface RegisterPageProps {
  onNavigateLogin: () => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigateLogin }) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'teacher' | 'student'>('student');
  
  // Role specific fields
  const [employeeId, setEmployeeId] = useState('');
  const [department, setDepartment] = useState('');
  const [studentId, setStudentId] = useState('');
  const [parentContact, setParentContact] = useState('');
  const [classId, setClassId] = useState('');
  
  const [classes, setClasses] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const data = await api.get('/classes');
        setClasses(data);
        if (data.length > 0) setClassId(data[0]._id);
      } catch (err) {
        console.error('Failed to fetch classes for registration dropdown:', err);
      }
    };
    if (role === 'student') {
      fetchClasses();
    }
  }, [role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    const payload: Record<string, any> = {
      name,
      email,
      password,
      role,
    };

    if (role === 'teacher') {
      if (!employeeId) {
        setError('Employee ID is required for Teacher registration.');
        setIsLoading(false);
        return;
      }
      payload.employeeId = employeeId;
      payload.department = department;
    } else if (role === 'student') {
      if (!studentId || !classId) {
        setError('Student ID and Class Selection are required.');
        setIsLoading(false);
        return;
      }
      payload.studentId = studentId;
      payload.classId = classId;
      payload.parentContact = parentContact;
    }

    try {
      await register(payload);
      setSuccess('Account registered successfully! Redirecting...');
      setTimeout(() => {
        onNavigateLogin();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4 py-8">
      <div className="w-full max-w-md p-8 space-y-6 bg-slate-800 rounded-xl shadow-2xl border border-slate-700/50">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-cyan-400 tracking-tight">
            Register Profile
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Create your account to access the platform
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-700 placeholder-slate-400 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
              placeholder="Aarav Patel"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-700 placeholder-slate-400 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
              placeholder="name@school.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-700 placeholder-slate-400 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Account Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="w-full px-4 py-2 border border-slate-600 bg-slate-700 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
            >
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          {/* Teacher Specific Fields */}
          {role === 'teacher' && (
            <div className="space-y-4 border-t border-slate-700/50 pt-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Employee ID</label>
                <input
                  type="text"
                  required
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-600 bg-slate-700 placeholder-slate-400 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
                  placeholder="e.g., T104"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Department</label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-600 bg-slate-700 placeholder-slate-400 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
                  placeholder="e.g., Chemistry"
                />
              </div>
            </div>
          )}

          {/* Student Specific Fields */}
          {role === 'student' && (
            <div className="space-y-4 border-t border-slate-700/50 pt-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Student ID</label>
                <input
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-600 bg-slate-700 placeholder-slate-400 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
                  placeholder="e.g., S135"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Class Assigned</label>
                {classes.length > 0 ? (
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-600 bg-slate-700 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
                  >
                    {classes.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.gradeLevel}th Grade)
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-xs text-red-400 bg-red-950/20 p-2 rounded">
                    Error: No active classes found in the system. Seed the database first.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Parent Contact Number</label>
                <input
                  type="text"
                  value={parentContact}
                  onChange={(e) => setParentContact(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-600 bg-slate-700 placeholder-slate-400 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
                  placeholder="e.g., 9876543210"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-950/50 border border-red-500/30 p-3 rounded-md text-center">
              <p className="text-xs text-red-400">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-950/50 border border-green-500/30 p-3 rounded-md text-center">
              <p className="text-xs text-green-400">{success}</p>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={isLoading || (role === 'student' && classes.length === 0)}
              className="w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-semibold rounded-md text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-violet-500 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Creating account...' : 'Register'}
            </button>
          </div>
        </form>

        <div className="text-center text-xs text-slate-400">
          Already have an account?{' '}
          <button onClick={onNavigateLogin} className="text-cyan-400 hover:underline">
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
