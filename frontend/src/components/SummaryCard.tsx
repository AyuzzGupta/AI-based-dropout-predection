import React from 'react';

interface SummaryCardProps {
    title: string;
    value: number | string;
    color?: string; // Backwards compatibility for background color classes
    icon?: React.ReactNode;
    trend?: string;
    trendType?: 'up' | 'down' | 'neutral';
    subtitle?: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ 
    title, 
    value, 
    color, 
    icon, 
    trend, 
    trendType = 'neutral',
    subtitle 
}) => {
    // Determine trend color matching
    const getTrendColor = () => {
        if (trendType === 'up') return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/10';
        if (trendType === 'down') return 'text-rose-400 bg-rose-500/10 border-rose-500/10';
        return 'text-slate-400 bg-slate-500/10 border-slate-500/10';
    };

    // If color class is passed (old mock design system), we overlay it,
    // otherwise we use our standard SaaS glassmorphism styling
    const isLegacyColor = color && (color.startsWith('bg-') || color.includes(' '));

    return (
        <div 
            className={`p-6 rounded-xl border shadow-lg transition-all duration-300 transform hover:-translate-y-1 hover:shadow-violet-600/5 ${
                isLegacyColor 
                    ? `${color} border-transparent text-white` 
                    : 'bg-slate-900 border-slate-800/80 text-slate-100 hover:border-slate-700/80'
            }`}
        >
            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${isLegacyColor ? 'text-white/80' : 'text-slate-400'}`}>
                        {title}
                    </span>
                    <p className="text-3xl font-extrabold tracking-tight mt-1">{value}</p>
                </div>
                {icon && (
                    <div className={`p-2.5 rounded-lg border ${isLegacyColor ? 'bg-white/10 border-white/10' : 'bg-slate-800/50 border-slate-700/50 text-slate-400'}`}>
                        {icon}
                    </div>
                )}
            </div>

            {(trend || subtitle) && (
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800/50">
                    {trend ? (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isLegacyColor ? 'bg-white/15 text-white border-transparent' : getTrendColor()}`}>
                            {trend}
                        </span>
                    ) : <div />}
                    {subtitle && (
                        <span className={`text-xs ${isLegacyColor ? 'text-white/70' : 'text-slate-400'} font-medium`}>
                            {subtitle}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

export default SummaryCard;
