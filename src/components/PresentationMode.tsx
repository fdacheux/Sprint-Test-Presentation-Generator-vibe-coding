import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  ThumbsUp,
  TrendingUp,
  ShieldCheck,
  Bug,
  Layers,
  Sparkles,
  Award,
  ListTodo
} from 'lucide-react';
import { SprintTestReport } from '../types';
import { CampaignMetrics, getVerdictBadgeInfo } from '../utils/metrics';
import { DonutChart, ExecutionProgressBar, AnomalyDistributionChart } from './VisualCharts';

interface PresentationModeProps {
  report: SprintTestReport;
  metrics: CampaignMetrics;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({ report, metrics }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  const totalSlides = 5;

  const handleNext = () => {
    setCurrentSlide((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        handlePrev();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlide]);

  const verdictInfo = getVerdictBadgeInfo(report.metadata.verdict);

  const wentWellItems = report.retroItems.filter((i) => i.category === 'went_well');
  const toImproveItems = report.retroItems.filter((i) => i.category === 'to_improve');
  const actionItems = report.retroItems.filter((i) => i.category === 'action_item');
  const riskItems = report.retroItems.filter((i) => i.category === 'risk');

  return (
    <div id="presentation-deck" className="flex flex-col h-full bg-[#151c2e] text-slate-100 rounded-2xl overflow-hidden shadow-2xl border border-slate-700/80 ring-1 ring-white/10">
      {/* Presentation Top Control Bar */}
      <div className="flex items-center justify-between px-6 py-3 bg-[#0d1322]/90 border-b border-slate-700/80 backdrop-blur-sm select-none">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md">
            Slide {currentSlide + 1} of {totalSlides}
          </span>
          <span className="text-sm font-medium text-slate-300 truncate max-w-md hidden sm:inline">
            {report.metadata.sprintName || 'Sprint Test Report'}
          </span>
        </div>

        {/* Slide navigation quick pills */}
        <div className="flex items-center gap-1.5 bg-[#0a0f1d] px-2 py-1 rounded-lg border border-slate-800">
          {['Overview & Verdict', 'Execution by Module', 'Defects & Blockers', 'Process Retrospective', 'Action Plan & Sign-off'].map((title, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`px-3 py-1 text-xs rounded transition-all font-medium ${
                currentSlide === idx
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <span className="sm:hidden">{idx + 1}</span>
              <span className="hidden sm:inline">{title}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowNotes(!showNotes)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
              showNotes
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            Speaker Notes
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md border border-slate-700/60 transition-colors"
            title="Toggle Fullscreen (F)"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10 flex flex-col justify-between bg-gradient-to-br from-[#151c2e] via-[#121828] to-[#0d1322]">
        {/* SLIDE 1: Executive Overview & Release Verdict */}
        {currentSlide === 0 && (
          <div className="space-y-8 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
              <div>
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold tracking-widest uppercase mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Sprint Test Campaign Results
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                  {report.metadata.sprintName || 'Sprint Quality Review'}
                </h1>
                <p className="text-slate-300 text-sm mt-1">
                  Target Release: <span className="text-white font-bold">{report.metadata.targetRelease || 'v1.0'}</span> • Campaign Date: <span className="text-white font-bold">{report.metadata.campaignDate}</span>
                </p>
              </div>

              {/* Release Verdict Banner */}
              <div className="flex items-center gap-3 bg-slate-800/90 border border-slate-700 p-3.5 rounded-xl shadow-lg">
                <div className={`w-3.5 h-3.5 rounded-full animate-pulse ${verdictInfo.dotClass}`} />
                <div>
                  <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">Quality Verdict</div>
                  <div className="text-base font-bold text-white tracking-wide">{verdictInfo.label}</div>
                </div>
              </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Pass Rate Gauge */}
              <div className="bg-slate-800/80 border border-slate-600/70 rounded-xl p-6 flex flex-col items-center justify-center text-center backdrop-blur-sm shadow-md">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-4">
                  Pass Rate ({metrics.passed}/{metrics.passed + metrics.failed + metrics.blocked} Executed)
                </h3>
                <DonutChart
                  percentage={metrics.passRate}
                  size={140}
                  strokeWidth={14}
                  label="Pass Rate"
                  color="#10b981"
                  dark={true}
                />
                <p className="text-xs text-slate-300 mt-4">
                  Target: <span className="text-white font-bold">{report.metadata.targetPassRate || 90}%</span> {metrics.passRate >= (report.metadata.targetPassRate || 90) ? '✅ Goal Achieved' : '⚠️ Below Target'}
                </p>
              </div>

              {/* Defects & Anomalies */}
              <div className="bg-slate-800/80 border border-slate-600/70 rounded-xl p-6 flex flex-col justify-between backdrop-blur-sm shadow-md">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Anomalies Detected</h3>
                    <span className="px-2.5 py-0.5 text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded">
                      {metrics.totalAnomalies} Total
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-700/80">
                      <div className="text-xs text-rose-300 font-semibold">Blockers</div>
                      <div className="text-xl font-bold text-white">{metrics.blockerCount}</div>
                    </div>
                    <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-700/80">
                      <div className="text-xs text-orange-300 font-semibold">Critical</div>
                      <div className="text-xl font-bold text-white">{metrics.criticalCount}</div>
                    </div>
                    <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-700/80">
                      <div className="text-xs text-amber-300 font-semibold">Major</div>
                      <div className="text-xl font-bold text-white">{metrics.majorCount}</div>
                    </div>
                    <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-700/80">
                      <div className="text-xs text-sky-300 font-semibold">Minor</div>
                      <div className="text-xl font-bold text-white">{metrics.minorCount}</div>
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-300 border-t border-slate-700/80 pt-3 flex justify-between">
                  <span>Open: <strong className="text-white font-bold">{metrics.openAnomalies}</strong></span>
                  <span>In Progress: <strong className="text-white font-bold">{metrics.inProgressAnomalies}</strong></span>
                  <span>Fixed: <strong className="text-emerald-300 font-bold">{metrics.fixedAnomalies}</strong></span>
                </div>
              </div>

              {/* Execution Progress & Health Score */}
              <div className="bg-slate-800/80 border border-slate-600/70 rounded-xl p-6 flex flex-col justify-between backdrop-blur-sm shadow-md">
                <div>
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-2">Campaign Execution Progress</h3>
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-3xl font-extrabold text-white">{metrics.overallCompletionRate}%</span>
                    <span className="text-xs text-slate-300">({metrics.passed + metrics.failed + metrics.skipped} of {metrics.totalTests} test cases complete)</span>
                  </div>
                  <ExecutionProgressBar metrics={metrics} showLabels={false} />
                </div>

                <div className="mt-6 bg-slate-900/90 p-3.5 rounded-lg border border-slate-700/80">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-200 font-semibold">Quality Health Index</span>
                    <span className="font-bold text-indigo-300">{metrics.healthScore}/100</span>
                  </div>
                  <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${metrics.healthScore}%` }}
                      className={`h-full rounded-full ${
                        metrics.healthScore > 80 ? 'bg-emerald-500' : metrics.healthScore > 60 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Campaign Summary Statement */}
            <div className="bg-indigo-950/40 border border-indigo-800/40 rounded-xl p-5 text-sm text-slate-300">
              <div className="font-semibold text-indigo-300 flex items-center gap-2 mb-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                Test Manager Executive Assessment:
              </div>
              <p className="leading-relaxed text-slate-200">
                {report.metadata.summaryNotes || 'Test execution completed according to sprint definition of done. Review module details and anomalies below.'}
              </p>
            </div>
          </div>
        )}

        {/* SLIDE 2: Test Campaign Execution Breakdown */}
        {currentSlide === 1 && (
          <div className="space-y-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="border-b border-slate-800 pb-4">
              <div className="text-indigo-400 text-xs font-bold tracking-widest uppercase">Coverage & Status</div>
              <h2 className="text-2xl font-bold text-white">Test Execution Breakdown by Module</h2>
              <p className="text-slate-400 text-sm">Detailed status of test campaigns across functional areas.</p>
            </div>

            {/* Global Execution Bar */}
            <div className="bg-slate-800/70 p-5 rounded-xl border border-slate-700">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-300 mb-2">
                <span>Overall Execution Matrix ({metrics.totalTests} Total Tests)</span>
                <span className="text-emerald-400">{metrics.passRate}% Effective Pass Rate</span>
              </div>
              <ExecutionProgressBar metrics={metrics} showLabels={true} />
            </div>

            {/* Module Breakdown Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {metrics.moduleStats.map((mod) => (
                <div key={mod.module} className="bg-slate-800/50 border border-slate-700/60 p-4 rounded-xl flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-indigo-400" />
                        <h4 className="font-bold text-white text-sm">{mod.module}</h4>
                      </div>
                      <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                        mod.passPercentage >= 90 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {mod.passPercentage}% Pass
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 text-center my-3 text-xs">
                      <div className="bg-slate-900/80 py-1.5 px-1 rounded border border-slate-800">
                        <span className="text-emerald-400 font-bold block">{mod.passed}</span>
                        <span className="text-[10px] text-slate-100">Passed</span>
                      </div>
                      <div className="bg-slate-900/80 py-1.5 px-1 rounded border border-slate-800">
                        <span className="text-blue-400 font-bold block">{mod.ongoing}</span>
                        <span className="text-[10px] text-slate-100">Ongoing</span>
                      </div>
                      <div className="bg-slate-900/80 py-1.5 px-1 rounded border border-slate-800">
                        <span className="text-amber-400 font-bold block">{mod.blocked}</span>
                        <span className="text-[10px] text-slate-100">Blocked</span>
                      </div>
                      <div className="bg-slate-900/80 py-1.5 px-1 rounded border border-slate-800">
                        <span className="text-rose-400 font-bold block">{mod.failed}</span>
                        <span className="text-[10px] text-slate-100">Failed</span>
                      </div>
                      <div className="bg-slate-900/80 py-1.5 px-1 rounded border border-slate-800">
                        <span className="text-slate-100 font-bold block">{mod.skipped}</span>
                        <span className="text-[10px] text-slate-100">Skipped</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-2 w-full bg-slate-700/60 rounded-full overflow-hidden flex">
                    {mod.passed > 0 && <div style={{ width: `${(mod.passed / mod.total) * 100}%` }} className="bg-emerald-500" />}
                    {mod.ongoing > 0 && <div style={{ width: `${(mod.ongoing / mod.total) * 100}%` }} className="bg-blue-500" />}
                    {mod.blocked > 0 && <div style={{ width: `${(mod.blocked / mod.total) * 100}%` }} className="bg-amber-500" />}
                    {mod.failed > 0 && <div style={{ width: `${(mod.failed / mod.total) * 100}%` }} className="bg-rose-500" />}
                    {mod.skipped > 0 && <div style={{ width: `${(mod.skipped / mod.total) * 100}%` }} className="bg-slate-400" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SLIDE 3: Defects & Anomalies Deep Dive */}
        {currentSlide === 2 && (
          <div className="space-y-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="border-b border-slate-800 pb-4 flex justify-between items-end">
              <div>
                <div className="text-rose-400 text-xs font-bold tracking-widest uppercase">Engineering & Triage</div>
                <h2 className="text-2xl font-bold text-white">Anomalies, Blockers & Defect Status</h2>
                <p className="text-slate-400 text-sm">Actionable triage list for development team and technical leads.</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-white">{metrics.totalAnomalies}</span>
                <span className="text-xs text-slate-400 block">Total Sprint Defects</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Severity Distribution Column */}
              <div className="bg-slate-800/60 p-5 rounded-xl border border-slate-700">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Bug className="w-4 h-4 text-rose-400" />
                  Severity Distribution
                </h3>
                <AnomalyDistributionChart metrics={metrics} />

                <div className="mt-6 pt-4 border-t border-slate-700/70 space-y-2">
                  <div className="text-xs font-semibold text-slate-400 uppercase">Triage Status</div>
                  <div className="flex justify-between text-xs py-1">
                    <span className="text-slate-300">Open / Awaiting Fix:</span>
                    <span className="font-bold text-rose-400">{metrics.openAnomalies}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1">
                    <span className="text-slate-300">In Progress:</span>
                    <span className="font-bold text-blue-400">{metrics.inProgressAnomalies}</span>
                  </div>
                  <div className="flex justify-between text-xs py-1">
                    <span className="text-slate-300">Resolved / Verified:</span>
                    <span className="font-bold text-emerald-400">{metrics.fixedAnomalies}</span>
                  </div>
                </div>
              </div>

              {/* Active Anomalies List */}
              <div className="lg:col-span-2 bg-slate-800/60 p-5 rounded-xl border border-slate-700">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                  Critical Defect Log & Blockers
                </h3>
                {report.anomalies.length === 0 ? (
                  <div className="text-center py-10 text-slate-400">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-2 opacity-80" />
                    <p className="font-medium text-slate-200">No active anomalies recorded for this sprint!</p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                    {report.anomalies.map((anom) => (
                      <div
                        key={anom.id}
                        className={`p-3 rounded-lg border text-xs flex flex-col md:flex-row md:items-center justify-between gap-2 ${
                          anom.severity === 'blocker'
                            ? 'bg-rose-950/40 border-rose-800/60 text-rose-200'
                            : anom.severity === 'critical'
                            ? 'bg-orange-950/40 border-orange-800/60 text-orange-200'
                            : 'bg-slate-900/60 border-slate-800 text-slate-300'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 flex-1">
                          <span
                            className={`px-2 py-0.5 font-bold uppercase rounded text-[10px] tracking-wider shrink-0 ${
                              anom.severity === 'blocker'
                                ? 'bg-rose-600 text-white'
                                : anom.severity === 'critical'
                                ? 'bg-orange-600 text-white'
                                : anom.severity === 'major'
                                ? 'bg-amber-600 text-white'
                                : 'bg-sky-600 text-white'
                            }`}
                          >
                            {anom.severity}
                          </span>
                          <div>
                            <div className="font-semibold text-white">
                              <span className="font-mono text-indigo-300 mr-1.5">{anom.key}</span>
                              {anom.title}
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              Area: <span className="text-slate-300">{anom.component}</span> • Assigned: <span className="text-slate-300">{anom.assignedTo}</span>
                            </div>
                            {anom.notes && <div className="text-[11px] text-slate-300 mt-1 italic">Note: {anom.notes}</div>}
                          </div>
                        </div>

                        <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase self-start md:self-center shrink-0 ${
                          anom.status === 'fixed'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : anom.status === 'in_progress'
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}>
                          {anom.status.replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 4: Process Retrospective (What Went Well vs. Things to Involve/Improve) */}
        {currentSlide === 3 && (
          <div className="space-y-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="border-b border-slate-800 pb-4">
              <div className="text-emerald-400 text-xs font-bold tracking-widest uppercase">Continuous Improvement</div>
              <h2 className="text-2xl font-bold text-white">Sprint Test Process Retrospective</h2>
              <p className="text-slate-400 text-sm">Key qualitative takeaways for the team (Dev + Test + Management).</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Things That Went Well */}
              <div className="bg-emerald-950/20 border border-emerald-800/40 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-emerald-300 font-bold text-base mb-4 border-b border-emerald-800/40 pb-2.5">
                    <ThumbsUp className="w-5 h-5 text-emerald-400" />
                    Things That Went Well in the Process
                  </div>
                  <div className="space-y-3">
                    {wentWellItems.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No items listed.</p>
                    ) : (
                      wentWellItems.map((item) => (
                        <div key={item.id} className="bg-slate-900/70 border border-emerald-800/30 p-3.5 rounded-lg text-xs space-y-1">
                          <div className="text-slate-200 font-medium leading-relaxed">{item.text}</div>
                          {item.owner && (
                            <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
                              <Award className="w-3.5 h-3.5" /> Owner / Contributor: {item.owner}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Things to Involve & Improve */}
              <div className="bg-amber-950/20 border border-amber-800/40 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-base mb-4 border-b border-amber-800/40 pb-2.5">
                    <TrendingUp className="w-5 h-5 text-amber-400" />
                    Things to Involve & Areas to Improve
                  </div>
                  <div className="space-y-3">
                    {toImproveItems.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No items listed.</p>
                    ) : (
                      toImproveItems.map((item) => (
                        <div key={item.id} className="bg-slate-900/70 border border-amber-800/30 p-3.5 rounded-lg text-xs space-y-1">
                          <div className="text-slate-200 font-medium leading-relaxed">{item.text}</div>
                          {item.owner && (
                            <div className="text-[11px] text-amber-400 font-semibold flex items-center gap-1 mt-1">
                              <AlertTriangle className="w-3.5 h-3.5" /> Involving: {item.owner}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 5: Quality Verdict & Next Sprint Action Items */}
        {currentSlide === 4 && (
          <div className="space-y-6 max-w-6xl mx-auto w-full animate-fadeIn">
            <div className="border-b border-slate-800 pb-4 flex flex-col md:flex-row justify-between md:items-center gap-2">
              <div>
                <div className="text-indigo-400 text-xs font-bold tracking-widest uppercase">Sign-Off & Commitments</div>
                <h2 className="text-2xl font-bold text-white">Action Plan & Release Sign-Off</h2>
                <p className="text-slate-400 text-sm">Agreed next actions for Dev, QA and Management before next sprint.</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Final Recommendation:</span>
                <span className={`px-3 py-1 text-xs font-bold rounded-lg uppercase ${verdictInfo.badgeClass}`}>
                  {verdictInfo.label}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Action items list */}
              <div className="lg:col-span-2 bg-slate-800/60 p-5 rounded-xl border border-slate-700 space-y-4">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <ListTodo className="w-4 h-4 text-indigo-400" />
                  Key Action Items for Next Sprint
                </h3>

                <div className="space-y-2.5">
                  {actionItems.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-4">No specific action items documented.</p>
                  ) : (
                    actionItems.map((act) => (
                      <div key={act.id} className="bg-slate-900/70 border border-slate-700/80 p-3.5 rounded-lg flex items-start gap-3 text-xs">
                        <div className="w-5 h-5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                          ✓
                        </div>
                        <div className="flex-1">
                          <p className="text-slate-200 font-semibold">{act.text}</p>
                          {act.owner && (
                            <div className="text-[11px] text-slate-400 mt-1">
                              Assigned Lead: <span className="text-indigo-300 font-medium">{act.owner}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Stakeholder Sign-Off Matrix */}
              <div className="bg-slate-800/60 p-5 rounded-xl border border-slate-700 space-y-4">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Stakeholder Sign-Off</h3>

                <div className="space-y-3 text-xs">
                  <div className="bg-slate-900/70 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] text-slate-400">Test Manager</div>
                    <div className="font-bold text-white text-sm">{report.metadata.testManager || 'Alex Morgan'}</div>
                    <div className="text-emerald-400 text-[11px] mt-1 font-medium">✓ Report Submitted</div>
                  </div>

                  <div className="bg-slate-900/70 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] text-slate-400">Development Lead</div>
                    <div className="font-bold text-white text-sm">{report.metadata.devLead || 'Sarah Chen'}</div>
                    <div className="text-indigo-300 text-[11px] mt-1 font-medium">✓ Triage Reviewed</div>
                  </div>

                  <div className="bg-slate-900/70 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] text-slate-400">Product Owner</div>
                    <div className="font-bold text-white text-sm">{report.metadata.productOwner || 'David Miller'}</div>
                    <div className="text-amber-400 text-[11px] mt-1 font-medium">⏳ Release Acceptance</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Speaker Notes Overlay Drawer */}
      {showNotes && (
        <div className="bg-slate-950 border-t border-slate-800 p-4 text-xs text-amber-200/90 flex items-start gap-3 animate-slideUp">
          <div className="font-bold uppercase tracking-wider text-amber-400 shrink-0 flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            Speaker Prompt:
          </div>
          <div className="flex-1">
            {currentSlide === 0 && (
              <p>
                "Highlight the overall {metrics.passRate}% pass rate against our {report.metadata.targetPassRate}% goal, and explain the rationale behind our {verdictInfo.label} recommendation."
              </p>
            )}
            {currentSlide === 1 && (
              <p>
                "Walk through each module. Emphasize completed modules and highlight any ongoing tests currently in the device lab."
              </p>
            )}
            {currentSlide === 2 && (
              <p>
                "Detail the blocker ({metrics.blockerCount}) and critical ({metrics.criticalCount}) defects for developers. Review assigned owners and estimated patch timelines."
              </p>
            )}
            {currentSlide === 3 && (
              <p>
                "Present the process retrospective: celebrate process wins (like automated test speedup) and address process bottlenecks like staging environment downtime."
              </p>
            )}
            {currentSlide === 4 && (
              <p>
                "Conclude with agreed action items and confirm stakeholder sign-off with Dev Lead and Product Owner before sprint close."
              </p>
            )}
          </div>
        </div>
      )}

      {/* Bottom Navigation Toolbar */}
      <div className="flex items-center justify-between px-6 py-3.5 bg-slate-950 border-t border-slate-800/80">
        <div className="text-xs text-slate-400 flex items-center gap-2">
          <span>Tip: Use <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300 font-mono text-[10px]">Space</kbd> or <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300 font-mono text-[10px]">Arrow Keys</kbd> to navigate</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrev}
            disabled={currentSlide === 0}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              currentSlide === 0
                ? 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <span className="text-xs font-semibold text-slate-300">
            {currentSlide + 1} / {totalSlides}
          </span>

          <button
            onClick={handleNext}
            disabled={currentSlide === totalSlides - 1}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              currentSlide === totalSlides - 1
                ? 'bg-slate-900 text-slate-600 cursor-not-allowed border border-slate-800'
                : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm'
            }`}
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
