import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';

interface LoginPageProps {
    onNavigateRegister?: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onNavigateRegister }) => {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await login(email, password);
        } catch (err: any) {
            setError(err.message || 'Invalid credentials. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
            <div className="w-full max-w-md p-8 space-y-8 bg-slate-800 rounded-xl shadow-2xl border border-slate-700/50">
                <div className="text-center">
                    <h1 className="text-3xl font-extrabold text-cyan-400 tracking-tight">
                        AI Dropout Prediction
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Sign in to access your dashboard
                    </p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Email address</label>
                            <input
                                id="email-address"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-2 border border-slate-600 bg-slate-700 placeholder-slate-400 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
                                placeholder="e.g., sharma@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-2 border border-slate-600 bg-slate-700 placeholder-slate-400 text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all sm:text-sm"
                                placeholder="password123"
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-950/50 border border-red-500/30 p-3 rounded-md text-center">
                            <p className="text-xs text-red-400">{error}</p>
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center py-2.5 px-4 border border-transparent text-sm font-semibold rounded-md text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-violet-500 transition-colors disabled:opacity-50"
                        >
                            {isLoading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </div>
                </form>

                <div className="border-t border-slate-700/50 pt-4 text-center">
                    <p className="text-xs text-slate-400 mb-3">Demo Accounts Info:</p>
                    <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-400">
                        <div className="bg-slate-900/40 p-2 rounded">
                            <span className="font-bold text-cyan-400 block">Admin</span>
                            admin@school.com<br/>(admin123)
                        </div>
                        <div className="bg-slate-900/40 p-2 rounded">
                            <span className="font-bold text-cyan-400 block">Teacher</span>
                            sharma@example.com<br/>(password123)
                        </div>
                        <div className="bg-slate-900/40 p-2 rounded">
                            <span className="font-bold text-cyan-400 block">Student</span>
                            aarav.patel@student.com<br/>(password123)
                        </div>
                    </div>
                </div>

                {onNavigateRegister && (
                    <div className="text-center text-xs text-slate-400 pt-2">
                        Don't have an account?{' '}
                        <button onClick={onNavigateRegister} className="text-cyan-400 hover:underline">
                            Register profile
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LoginPage;
