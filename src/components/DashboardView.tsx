import React, { useState } from 'react';
import {
  CheckCircle,
  AlertCircle,
  XCircle,
  Clock,
  Layers,
  Bug,
  ThumbsUp,
  TrendingUp,
  ShieldCheck,
  Users,
  Code2,
  Briefcase,
  FlaskConical,
  Filter,
  ArrowUpRight
} from 'lucide-react';
import { SprintTestReport, AudienceView } from '../types';
import { CampaignMetrics, getVerdictBadgeInfo } from '../utils/metrics';
import { DonutChart, ExecutionProgressBar, AnomalyDistributionChart } from './VisualCharts';

interface DashboardViewProps {
  report: SprintTestReport;
  metrics: CampaignMetrics;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ report, metrics }) => {
  const [audience, setAudience] = useState<AudienceView>('all');
  const [filterModule, setFilterModule] = useState<string>('all');

  const verdictInfo = getVerdictBadgeInfo(report.metadata.verdict);

  const modules = Array.from(new Set(report.testCases.map((tc) => tc.module).filter(Boolean)));

  const filteredTestCases = report.testCases.filter((tc) => {
    if (filterModule !== 'all' && tc.module !== filterModule) return false;
    return true;
  });

  const wentWellItems = report.retroItems.filter((i) => i.category === 'went_well');
  const toImproveItems = report.retroItems.filter((i) => i.category === 'to_improve');
  const actionItems = report.retroItems.filter((i) => i.category === 'action_item');

  return (
    <div className="space-y-6">
      {/* Top Banner & Audience Switcher */}
      <div className="bg-[#151c2e] rounded-2xl p-6 border border-slate-700/80 shadow-xl ring-1 ring-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
            <FlaskConical className="w-4 h-4" />
            Sprint Quality & Test Campaign Dashboard
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            {report.metadata.sprintName || 'Sprint Test Campaign'}
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1">
            <span>Target: <strong className="text-slate-200">{report.metadata.targetRelease || 'v1.0'}</strong></span>
            <span>•</span>
            <span>Date: <strong className="text-slate-200">{report.metadata.campaignDate}</strong></span>
            <span>•</span>
            <span>Test Lead: <strong className="text-slate-200">{report.metadata.testManager || 'QA Team'}</strong></span>
          </div>
        </div>

        {/* Audience Filter Pills */}
        <div className="flex items-center gap-1.5 bg-[#0a0f1d] p-1.5 rounded-xl border border-slate-800 self-start lg:self-center">
          <button
            onClick={() => setAudience('all')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              audience === 'all'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            All Team View
          </button>
          <button
            onClick={() => setAudience('management')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              audience === 'management'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            Management
          </button>
          <button
            onClick={() => setAudience('dev')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              audience === 'dev'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Dev Triage
          </button>
          <button
            onClick={() => setAudience('test')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              audience === 'test'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            QA & Process
          </button>
        </div>
      </div>

      {/* KPI Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pass Rate Card */}
        <div className="bg-[#151c2e] p-5 rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pass Rate</span>
            <div className="text-2xl font-extrabold text-white mt-1">
              {metrics.passRate}%
            </div>
            <span className="text-xs text-slate-400 mt-0.5 block">
              {metrics.passed} passed of {metrics.passed + metrics.failed + metrics.blocked} executed
            </span>
          </div>
          <DonutChart percentage={metrics.passRate} size={64} strokeWidth={8} label="" dark={true} />
        </div>

        {/* Total Executed */}
        <div className="bg-[#151c2e] p-5 rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Execution</span>
            <span className="p-1.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-md">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-white">{metrics.totalTests} Tests</div>
            <div className="text-xs text-slate-400 mt-0.5">
              <span className="text-emerald-400">{metrics.passed} Pass</span> •{' '}
              <span className="text-blue-400">{metrics.ongoing} Run</span> •{' '}
              <span className="text-amber-400">{metrics.blocked} Block</span> •{' '}
              <span className="text-rose-400">{metrics.failed} Fail</span>
            </div>
          </div>
        </div>

        {/* Defects Count */}
        <div className="bg-[#151c2e] p-5 rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Anomalies</span>
            <span className="p-1.5 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-md">
              <Bug className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-rose-400">{metrics.totalAnomalies} Defects</div>
            <div className="text-xs text-slate-400 mt-0.5">
              <span className="text-rose-400 font-semibold">{metrics.blockerCount} Blocker</span> •{' '}
              <span className="text-orange-400 font-semibold">{metrics.criticalCount} Critical</span> •{' '}
              <span className="text-emerald-400 font-semibold">{metrics.fixedAnomalies} Fixed</span>
            </div>
          </div>
        </div>

        {/* Verdict Badge */}
        <div className="bg-[#151c2e] p-5 rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Release Verdict</span>
            <span className="p-1.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-md">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-extrabold border ${verdictInfo.badgeClass}`}>
              <span className={`w-2 h-2 rounded-full ${verdictInfo.dotClass}`} />
              {verdictInfo.label}
            </div>
            <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">
              {verdictInfo.description}
            </div>
          </div>
        </div>
      </div>

      {/* AUDIENCE 1: ALL TEAM / EXECUTIVE OVERVIEW */}
      {(audience === 'all' || audience === 'management') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Progress and Module List */}
          <div className="lg:col-span-2 bg-[#151c2e] p-6 rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 space-y-6">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                  Test Execution Progress ({metrics.overallCompletionRate}% Completed)
                </h3>
              </div>
              <ExecutionProgressBar metrics={metrics} showLabels={true} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">
                Module Breakdown
              </h3>
              <div className="space-y-3">
                {metrics.moduleStats.map((mod) => (
                  <div key={mod.module} className="p-3.5 bg-slate-900/80 rounded-xl border border-slate-800">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-bold text-slate-100 text-sm">{mod.module}</span>
                      <span className="text-xs font-semibold text-slate-400">
                        {mod.passed}/{mod.total} Passed ({mod.passPercentage}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden flex">
                      {mod.passed > 0 && <div style={{ width: `${(mod.passed / mod.total) * 100}%` }} className="bg-emerald-500" />}
                      {mod.ongoing > 0 && <div style={{ width: `${(mod.ongoing / mod.total) * 100}%` }} className="bg-blue-500" />}
                      {mod.blocked > 0 && <div style={{ width: `${(mod.blocked / mod.total) * 100}%` }} className="bg-amber-500" />}
                      {mod.failed > 0 && <div style={{ width: `${(mod.failed / mod.total) * 100}%` }} className="bg-rose-500" />}
                      {mod.skipped > 0 && <div style={{ width: `${(mod.skipped / mod.total) * 100}%` }} className="bg-slate-700" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Anomaly Distribution & Release Readiness */}
          <div className="bg-[#151c2e] p-6 rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4">
                Defect Severity Breakdown
              </h3>
              <AnomalyDistributionChart metrics={metrics} />
            </div>

            <div className="pt-4 border-t border-slate-800">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">
                Release Confidence Rating
              </h3>
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 text-center">
                <div className="text-3xl font-black text-white">{metrics.healthScore}/100</div>
                <div className="text-xs font-medium text-slate-400 mt-1">
                  {metrics.healthScore >= 85 ? 'High Confidence (Ready to Ship)' : metrics.healthScore >= 65 ? 'Moderate Risk (Requires Hotfix)' : 'High Risk (Do Not Deploy)'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AUDIENCE 2: DEVELOPER TRIAGE VIEW */}
      {(audience === 'all' || audience === 'dev') && (
        <div className="bg-[#151c2e] p-6 rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Bug className="w-5 h-5 text-rose-500" />
                Developer Defect Triage & Blockers
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Active sprint bugs categorized by severity, component, and assignee.
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg self-start sm:self-auto">
              {metrics.blockerCount + metrics.criticalCount} High-Priority Items
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3 font-semibold">Key</th>
                  <th className="py-2.5 px-3 font-semibold">Severity</th>
                  <th className="py-2.5 px-3 font-semibold">Summary</th>
                  <th className="py-2.5 px-3 font-semibold">Component</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold">Assigned To</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {report.anomalies.map((anom) => (
                  <tr key={anom.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-indigo-400">{anom.key}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                        anom.severity === 'blocker' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : anom.severity === 'critical' ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' : anom.severity === 'major' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                      }`}>
                        {anom.severity}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-200 max-w-md">
                      {anom.title}
                      {anom.notes && <div className="text-[11px] text-slate-400 mt-0.5">{anom.notes}</div>}
                    </td>
                    <td className="py-3 px-3 text-slate-300">{anom.component}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        anom.status === 'fixed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : anom.status === 'in_progress' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}>
                        {anom.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-300">{anom.assignedTo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AUDIENCE 3: QA & PROCESS RETROSPECTIVE */}
      {(audience === 'all' || audience === 'test') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Went well */}
          <div className="bg-[#151c2e] p-6 rounded-2xl border border-emerald-500/30 shadow-xl ring-1 ring-emerald-500/20 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-base border-b border-emerald-500/20 pb-3">
              <ThumbsUp className="w-5 h-5 text-emerald-400" />
              What Went Well in the Test Campaign
            </div>
            <div className="space-y-3">
              {wentWellItems.map((item) => (
                <div key={item.id} className="p-3.5 bg-emerald-950/40 rounded-xl border border-emerald-500/20 text-xs space-y-1">
                  <p className="font-semibold text-emerald-100 leading-relaxed">{item.text}</p>
                  {item.owner && (
                    <div className="text-[11px] text-emerald-400 font-medium">
                      Leader / Area: {item.owner}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Things to Involve & Action Items */}
          <div className="bg-[#151c2e] p-6 rounded-2xl border border-amber-500/30 shadow-xl ring-1 ring-amber-500/20 space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-base border-b border-amber-500/20 pb-3">
              <TrendingUp className="w-5 h-5 text-amber-400" />
              Things to Involve & Action Items
            </div>
            <div className="space-y-3">
              {toImproveItems.map((item) => (
                <div key={item.id} className="p-3.5 bg-amber-950/40 rounded-xl border border-amber-500/20 text-xs space-y-1">
                  <p className="font-semibold text-amber-100 leading-relaxed">{item.text}</p>
                  {item.owner && (
                    <div className="text-[11px] text-amber-400 font-medium">
                      Involves: {item.owner}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Test Cases Table Section with Module Filter */}
      <div className="bg-[#151c2e] p-6 rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-white">
              Complete Test Execution Table ({filteredTestCases.length} items)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Review raw test results, assigned testers, and execution status.
            </p>
          </div>

          {/* Module Filter Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filterModule}
              onChange={(e) => setFilterModule(e.target.value)}
              className="text-xs bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Modules ({report.testCases.length})</option>
              {modules.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Module</th>
                <th className="py-2.5 px-3 font-semibold">Test Case Description</th>
                <th className="py-2.5 px-3 font-semibold">Priority</th>
                <th className="py-2.5 px-3 font-semibold">Tester</th>
                <th className="py-2.5 px-3 font-semibold">Notes / Execution Log</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredTestCases.map((tc) => (
                <tr key={tc.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      tc.status === 'passed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : tc.status === 'ongoing' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : tc.status === 'blocked' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : tc.status === 'failed' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}>
                      {tc.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-300">{tc.module}</td>
                  <td className="py-3 px-3 font-medium text-slate-100 max-w-sm">{tc.testCaseName}</td>
                  <td className="py-3 px-3">
                    <span className={`capitalize font-semibold ${tc.priority === 'high' ? 'text-rose-400' : tc.priority === 'medium' ? 'text-amber-400' : 'text-slate-400'}`}>
                      {tc.priority}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-300">{tc.assignee}</td>
                  <td className="py-3 px-3 text-slate-400 text-[11px]">{tc.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
