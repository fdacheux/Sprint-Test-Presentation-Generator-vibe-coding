import React from 'react';
import { CampaignMetrics } from '../utils/metrics';

interface DonutChartProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  color?: string;
  dark?: boolean;
}

export const DonutChart: React.FC<DonutChartProps> = ({
  percentage,
  size = 140,
  strokeWidth = 14,
  label = 'Pass Rate',
  sublabel = 'of executed tests',
  color = '#10b981', // emerald-500
  dark = false
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const validPct = Math.min(100, Math.max(0, percentage || 0));
  const strokeDashoffset = circumference - (validPct / 100) * circumference;

  let dynamicColor = color;
  if (color === '#10b981') {
    if (validPct < 75) dynamicColor = '#ef4444'; // red
    else if (validPct < 90) dynamicColor = '#f59e0b'; // amber
    else dynamicColor = '#10b981'; // emerald
  }

  return (
    <div className="flex flex-col items-center justify-center relative">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={dark ? '#334155' : '#e2e8f0'}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={dynamicColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`text-2xl font-bold tracking-tight ${dark ? 'text-white' : 'text-slate-800'}`}>
          {validPct}%
        </span>
        <span className={`text-[11px] font-semibold uppercase tracking-wider ${dark ? 'text-slate-200' : 'text-slate-600'}`}>
          {label}
        </span>
      </div>
      {sublabel && <p className={`text-xs mt-2 text-center ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{sublabel}</p>}
    </div>
  );
};

interface ExecutionProgressBarProps {
  metrics: CampaignMetrics;
  showLabels?: boolean;
}

export const ExecutionProgressBar: React.FC<ExecutionProgressBarProps> = ({ metrics, showLabels = true }) => {
  const { totalTests, passed, failed, blocked, ongoing, skipped } = metrics;
  if (totalTests === 0) {
    return <div className="h-4 bg-slate-100 rounded-full w-full"></div>;
  }

  const pPassed = (passed / totalTests) * 100;
  const pFailed = (failed / totalTests) * 100;
  const pBlocked = (blocked / totalTests) * 100;
  const pOngoing = (ongoing / totalTests) * 100;
  const pSkipped = (skipped / totalTests) * 100;

  return (
    <div className="w-full space-y-2">
      <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
        {pPassed > 0 && (
          <div
            style={{ width: `${pPassed}%` }}
            className="bg-emerald-500 hover:bg-emerald-600 transition-all relative group"
            title={`Passed: ${passed} (${Math.round(pPassed)}%)`}
          />
        )}
        {pOngoing > 0 && (
          <div
            style={{ width: `${pOngoing}%` }}
            className="bg-blue-500 hover:bg-blue-600 transition-all relative group"
            title={`Ongoing: ${ongoing} (${Math.round(pOngoing)}%)`}
          />
        )}
        {pBlocked > 0 && (
          <div
            style={{ width: `${pBlocked}%` }}
            className="bg-amber-500 hover:bg-amber-600 transition-all relative group"
            title={`Blocked: ${blocked} (${Math.round(pBlocked)}%)`}
          />
        )}
        {pFailed > 0 && (
          <div
            style={{ width: `${pFailed}%` }}
            className="bg-rose-500 hover:bg-rose-600 transition-all relative group"
            title={`Failed: ${failed} (${Math.round(pFailed)}%)`}
          />
        )}
        {pSkipped > 0 && (
          <div
            style={{ width: `${pSkipped}%` }}
            className="bg-slate-300 hover:bg-slate-400 transition-all relative group"
            title={`Skipped: ${skipped} (${Math.round(pSkipped)}%)`}
          />
        )}
      </div>

      {showLabels && (
        <div className="flex flex-wrap items-center justify-between text-xs text-slate-100 pt-1 gap-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
            <span>Passed: <strong className="text-slate-100">{passed}</strong> ({Math.round(pPassed)}%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
            <span>Ongoing: <strong className="text-slate-100">{ongoing}</strong> ({Math.round(pOngoing)}%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" />
            <span>Blocked: <strong className="text-slate-100">{blocked}</strong> ({Math.round(pBlocked)}%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
            <span>Failed: <strong className="text-slate-100">{failed}</strong> ({Math.round(pFailed)}%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 inline-block" />
            <span>Skipped: <strong className="text-slate-100">{skipped}</strong> ({Math.round(pSkipped)}%)</span>
          </div>
        </div>
      )}
    </div>
  );
};

interface AnomalyBarChartProps {
  metrics: CampaignMetrics;
}

export const AnomalyDistributionChart: React.FC<AnomalyBarChartProps> = ({ metrics }) => {
  const { blockerCount, criticalCount, majorCount, minorCount, totalAnomalies } = metrics;
  const max = Math.max(blockerCount, criticalCount, majorCount, minorCount, 1);

  const items = [
    { label: 'Blocker', count: blockerCount, color: 'bg-rose-600', textColor: 'text-rose-700', bgLight: 'bg-rose-50' },
    { label: 'Critical', count: criticalCount, color: 'bg-orange-500', textColor: 'text-orange-700', bgLight: 'bg-orange-50' },
    { label: 'Major', count: majorCount, color: 'bg-amber-500', textColor: 'text-amber-700', bgLight: 'bg-amber-50' },
    { label: 'Minor', count: minorCount, color: 'bg-sky-500', textColor: 'text-sky-700', bgLight: 'bg-sky-50' },
  ];

  return (
    <div className="space-y-3">
      {items.map(item => {
        const pct = (item.count / max) * 100;
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-200">{item.label}</span>
              <span className={`font-bold ${item.textColor}`}>
                {item.count} <span className="font-normal text-slate-400">({totalAnomalies > 0 ? Math.round((item.count / totalAnomalies) * 100) : 0}%)</span>
              </span>
            </div>
            <div className={`h-2.5 w-full ${item.bgLight} rounded-full overflow-hidden`}>
              <div
                style={{ width: `${pct}%` }}
                className={`h-full ${item.color} rounded-full transition-all duration-500`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
