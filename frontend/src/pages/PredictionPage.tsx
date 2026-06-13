import React, { useState } from 'react';
import { RiskLevel } from '../types.js';
import { api } from '../services/api.js';

interface PredictionResult {
    chance: number;
    riskLevel: RiskLevel;
}

const riskDisplayConfig: Record<RiskLevel, { color: string, message: string }> = {
    [RiskLevel.Low]: { color: 'text-green-400', message: "The student has a low probability of dropping out. Continue to monitor and encourage them." },
    [RiskLevel.Medium]: { color: 'text-orange-400', message: "The student is at a medium risk of dropping out. Proactive engagement and support are recommended." },
    [RiskLevel.High]: { color: 'text-red-400', message: "The student has a high probability of dropping out. Immediate intervention and counseling are strongly advised." },
};

const PredictionPage: React.FC = () => {
    const [attendance, setAttendance] = useState(85);
    const [avgScore, setAvgScore] = useState(75);
    const [feesDue, setFeesDue] = useState(10);
    const [result, setResult] = useState<PredictionResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handlePredict = async () => {
        setIsLoading(true);
        setResult(null);
        setError('');

        try {
            const predictionResult = await api.post('/predictions/predict', {
                attendanceRate: attendance,
                avgScore: avgScore,
                feesDueDays: feesDue,
            });
            setResult(predictionResult);
        } catch (err: any) {
            console.error("Prediction failed:", err);
            setError(err.message || 'Failed to compute predictions. Check server connection.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <header className="text-center mb-8">
                <h1 className="text-3xl md:text-4xl font-bold text-cyan-400">AI Dropout Prediction Model</h1>
                <p className="text-slate-400 mt-1">Enter student metrics to calculate dropout risk.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <div className="bg-slate-800 p-8 rounded-lg shadow-lg space-y-6 border border-slate-700/50">
                    <div>
                        <label htmlFor="attendance" className="block text-sm font-medium text-slate-300 mb-2 flex justify-between">
                            <span>Attendance Percentage</span>
                            <span className="text-cyan-400 font-bold">{attendance}%</span>
                        </label>
                        <input
                            type="range"
                            id="attendance"
                            min="0"
                            max="100"
                            value={attendance}
                            onChange={(e) => setAttendance(parseInt(e.target.value, 10))}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                     <div>
                        <label htmlFor="avgScore" className="block text-sm font-medium text-slate-300 mb-2 flex justify-between">
                            <span>Average Score Rating</span>
                            <span className="text-cyan-400 font-bold">{avgScore}/100</span>
                        </label>
                        <input
                            type="range"
                            id="avgScore"
                            min="0"
                            max="100"
                            value={avgScore}
                            onChange={(e) => setAvgScore(parseInt(e.target.value, 10))}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                     <div>
                        <label htmlFor="feesDue" className="block text-sm font-medium text-slate-300 mb-2 flex justify-between">
                            <span>Fees Due Delay</span>
                            <span className="text-cyan-400 font-bold">{feesDue} days overdue</span>
                        </label>
                        <input
                            type="range"
                            id="feesDue"
                            min="0"
                            max="90"
                            value={feesDue}
                            onChange={(e) => setFeesDue(parseInt(e.target.value, 10))}
                            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                    
                    {error && <p className="text-xs text-red-400 text-center">{error}</p>}

                    <button
                        onClick={handlePredict}
                        disabled={isLoading}
                        className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-4 rounded-md transition-colors text-lg disabled:opacity-50 disabled:cursor-wait flex justify-center items-center shadow-lg hover:shadow-violet-600/20"
                    >
                        {isLoading ? (
                            <>
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                                Predicting...
                            </>
                        ) : (
                            'Predict Risk'
                        )}
                    </button>
                </div>
                
                <div className="bg-slate-800 p-8 rounded-lg shadow-lg h-full flex flex-col justify-center items-center min-h-[320px] border border-slate-700/50">
                    {isLoading ? (
                        <div className="text-center text-slate-400">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto animate-pulse"></div>
                            <p className="text-lg mt-4">AI is analyzing the metrics data...</p>
                        </div>
                    ) : result ? (
                        <div className="text-center">
                            <p className="text-slate-400 text-lg">Predicted Dropout Chance</p>
                            <p className={`text-7xl font-bold my-3 ${riskDisplayConfig[result.riskLevel].color}`}>
                                {result.chance}%
                            </p>
                             <p className={`text-2xl font-semibold mb-4 ${riskDisplayConfig[result.riskLevel].color}`}>
                                Risk Level: {result.riskLevel}
                            </p>
                            <p className="text-slate-300 max-w-sm text-sm">
                                {riskDisplayConfig[result.riskLevel].message}
                            </p>
                        </div>
                    ) : (
                        <div className="text-center text-slate-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-slate-600 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-sm">Your prediction result will appear here.</p>
                            <p className="text-xs text-slate-500 mt-1">Adjust sliders and click "Predict Risk".</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PredictionPage;
