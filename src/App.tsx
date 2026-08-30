/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Presentation,
  LayoutDashboard,
  Table as TableIcon,
  Share2,
  FlaskConical,
  Sparkles,
  RotateCcw,
  Check,
  Play,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { SprintTestReport, ActiveTab } from './types';
import { defaultSprintData } from './data/sampleData';
import { computeMetrics } from './utils/metrics';
import { validateAndSanitizeReport } from './utils/security';
import { PresentationMode } from './components/PresentationMode';
import { DashboardView } from './components/DashboardView';
import { TableEditor } from './components/TableEditor';
import { ExportPanel } from './components/ExportPanel';

const STORAGE_KEY = 'sprint_test_report_data_v1';

export default function App() {
  const [report, setReport] = useState<SprintTestReport>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return validateAndSanitizeReport(parsed);
      }
    } catch (e) {
      console.warn('Storage read fallback to default:', e);
    }
    return defaultSprintData;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('presentation');
  const [isAutoSaved, setIsAutoSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(report));
      setIsAutoSaved(true);
      const timer = setTimeout(() => setIsAutoSaved(false), 2000);
      return () => clearTimeout(timer);
    } catch (e) {
      console.warn('Storage write error:', e);
    }
  }, [report]);

  const metrics = computeMetrics(report);

  const handleResetData = () => {
    if (window.confirm('Reset all tables to the default sample sprint campaign?')) {
      setReport(defaultSprintData);
    }
  };

  const handleSecurePurge = () => {
    if (window.confirm('Securely wipe all local campaign data from this browser? This removes all locally cached test records to prevent data remanence on shared terminals.')) {
      try {
        localStorage.removeItem(STORAGE_KEY);
        sessionStorage.clear();
      } catch (e) {
        console.warn('Storage purge error:', e);
      }
      setReport(defaultSprintData);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Global Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#111827]/95 backdrop-blur-md border-b border-slate-800/80 shadow-lg shadow-black/20 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                  Sprint Test Presentation
                </h1>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  ANSSI Hardened
                </span>
              </div>
            </div>
          </div>

          {/* Center Tab Navigation */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('presentation')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'presentation'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Presentation Slides</span>
              <span className="sm:hidden">Slides</span>
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Role Dashboard</span>
              <span className="sm:hidden">Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'editor'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Data Table & Import</span>
              <span className="sm:hidden">Table</span>
            </button>

            <button
              onClick={() => setActiveTab('export')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'export'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export & Share</span>
              <span className="sm:hidden">Export</span>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleResetData}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800/80 rounded-lg transition-colors"
              title="Reset to default sample dataset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={handleSecurePurge}
              className="p-2 text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors"
              title="Secure wipe cached local storage data"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {isAutoSaved && (
              <span className="hidden lg:flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                <Check className="w-3 h-3" /> Saved
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeTab === 'presentation' && (
          <div className="h-[750px] max-h-[85vh]">
            <PresentationMode report={report} metrics={metrics} />
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardView report={report} metrics={metrics} />
        )}

        {activeTab === 'editor' && (
          <TableEditor report={report} onChange={setReport} />
        )}

        {activeTab === 'export' && (
          <ExportPanel report={report} metrics={metrics} />
        )}
      </main>

      {/* Bottom Footer */}
      <footer className="border-t border-slate-800/80 bg-[#111827]/60 py-4 px-6 text-center text-xs text-slate-400 no-print flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl mx-auto w-full">
        <span>Sprint Test Presentation Generator</span>
        <span className="text-[11px] text-slate-500">
          Security: CSP Active • Sanitized I/O • CSV Formula Neutralized • Client-Side Confidentiality
        </span>
      </footer>
    </div>
  );
}
