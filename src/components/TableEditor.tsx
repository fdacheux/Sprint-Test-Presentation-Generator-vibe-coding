import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  FileSpreadsheet,
  Upload,
  Layers,
  Bug,
  ThumbsUp,
  TrendingUp,
  Settings2,
  Sparkles,
  Check,
  RotateCcw
} from 'lucide-react';
import {
  SprintTestReport,
  TestCaseRow,
  AnomalyItem,
  RetroItem,
  TestStatus,
  AnomalySeverity,
  AnomalyStatus,
  RetroCategory,
  VerdictStatus
} from '../types';
import { parseRawTableToTestCases, parseRawTableToAnomalies } from '../utils/importer';
import { validateAndSanitizeReport, sanitizeText } from '../utils/security';
import { alternativeSprintTemplates } from '../data/sampleData';

interface TableEditorProps {
  report: SprintTestReport;
  onChange: (updated: SprintTestReport) => void;
}

export const TableEditor: React.FC<TableEditorProps> = ({ report, onChange }) => {
  const [activeTab, setActiveTab] = useState<'testCases' | 'anomalies' | 'retro' | 'metadata'>('testCases');
  const [showImportModal, setShowImportModal] = useState(false);
  const [importTarget, setImportTarget] = useState<'testCases' | 'anomalies'>('testCases');
  const [pasteText, setPasteText] = useState('');
  const [selectedTemplateName, setSelectedTemplateName] = useState<string>('');

  // --- Test Case Operations ---
  const handleAddTestCase = () => {
    const newRow: TestCaseRow = {
      id: `tc-${Date.now()}`,
      module: 'General Module',
      testCaseName: 'New test case description',
      status: 'passed',
      anomalyCount: 0,
      priority: 'medium',
      assignee: report.metadata.testManager || 'QA',
      notes: ''
    };
    onChange({
      ...report,
      testCases: [newRow, ...report.testCases]
    });
  };

  const handleUpdateTestCase = (id: string, updates: Partial<TestCaseRow>) => {
    onChange({
      ...report,
      testCases: report.testCases.map((tc) => (tc.id === id ? { ...tc, ...updates } : tc))
    });
  };

  const handleDeleteTestCase = (id: string) => {
    onChange({
      ...report,
      testCases: report.testCases.filter((tc) => tc.id !== id)
    });
  };

  // --- Anomaly Operations ---
  const handleAddAnomaly = () => {
    const newBug: AnomalyItem = {
      id: `an-${Date.now()}`,
      key: `BUG-${100 + report.anomalies.length + 1}`,
      title: 'New defect summary',
      severity: 'major',
      status: 'open',
      component: 'Core Service',
      reportedBy: report.metadata.testManager || 'QA',
      assignedTo: report.metadata.devLead || 'Dev',
      notes: ''
    };
    onChange({
      ...report,
      anomalies: [newBug, ...report.anomalies]
    });
  };

  const handleUpdateAnomaly = (id: string, updates: Partial<AnomalyItem>) => {
    onChange({
      ...report,
      anomalies: report.anomalies.map((a) => (a.id === id ? { ...a, ...updates } : a))
    });
  };

  const handleDeleteAnomaly = (id: string) => {
    onChange({
      ...report,
      anomalies: report.anomalies.filter((a) => a.id !== id)
    });
  };

  // --- Retro Operations ---
  const handleAddRetro = (category: RetroCategory) => {
    const newItem: RetroItem = {
      id: `ret-${Date.now()}`,
      category,
      text: category === 'went_well' ? 'Great teamwork on test execution' : 'Environment instability needs attention',
      owner: 'Team',
      impact: 'medium'
    };
    onChange({
      ...report,
      retroItems: [...report.retroItems, newItem]
    });
  };

  const handleUpdateRetro = (id: string, updates: Partial<RetroItem>) => {
    onChange({
      ...report,
      retroItems: report.retroItems.map((r) => (r.id === id ? { ...r, ...updates } : r))
    });
  };

  const handleDeleteRetro = (id: string) => {
    onChange({
      ...report,
      retroItems: report.retroItems.filter((r) => r.id !== id)
    });
  };

  // --- Metadata Operations ---
  const handleUpdateMetadata = (updates: Partial<typeof report.metadata>) => {
    onChange({
      ...report,
      metadata: {
        ...report.metadata,
        ...updates
      }
    });
  };

  // --- Quick Import Handler ---
  const handlePerformImport = () => {
    if (!pasteText.trim()) return;

    if (importTarget === 'testCases') {
      const parsed = parseRawTableToTestCases(pasteText);
      if (parsed.length > 0) {
        onChange({
          ...report,
          testCases: [...report.testCases, ...parsed]
        });
        setPasteText('');
        setShowImportModal(false);
      }
    } else {
      const parsed = parseRawTableToAnomalies(pasteText);
      if (parsed.length > 0) {
        onChange({
          ...report,
          anomalies: [...report.anomalies, ...parsed]
        });
        setPasteText('');
        setShowImportModal(false);
      }
    }
  };

  const handleLoadTemplate = (templateIndex: number) => {
    const t = alternativeSprintTemplates[templateIndex];
    if (t) {
      onChange(validateAndSanitizeReport(t.data));
      setSelectedTemplateName(t.name);
    }
  };

  return (
    <div className="space-y-6">
      {/* Editor Header Bar with Template Selector and Import */}
      <div className="bg-[#151c2e] rounded-2xl p-6 border border-slate-700/80 shadow-xl ring-1 ring-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Sprint Test Data Table Editor</h2>
          <p className="text-xs text-slate-400 mt-1">
            Input, tweak, or paste spreadsheet rows to automatically update all charts, slides, and reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Preset Templates */}
          <select
            onChange={(e) => handleLoadTemplate(Number(e.target.value))}
            className="text-xs bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 font-medium text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            defaultValue=""
          >
            <option value="" disabled>
              Load Preset Campaign...
            </option>
            {alternativeSprintTemplates.map((t, idx) => (
              <option key={t.name} value={idx}>
                {t.name}
              </option>
            ))}
          </select>

          {/* Quick Paste Button */}
          <button
            onClick={() => {
              setImportTarget(activeTab === 'anomalies' ? 'anomalies' : 'testCases');
              setShowImportModal(true);
            }}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-indigo-600/30 text-indigo-300 hover:bg-indigo-600/40 rounded-lg border border-indigo-500/30 transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            Paste Spreadsheet / CSV
          </button>
        </div>
      </div>

      {/* Editor Tabs Navigation */}
      <div className="flex border-b border-slate-800 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('testCases')}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'testCases'
              ? 'border-indigo-500 text-indigo-400 bg-slate-900/60 rounded-t-lg'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          Test Execution Cases ({report.testCases.length})
        </button>

        <button
          onClick={() => setActiveTab('anomalies')}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'anomalies'
              ? 'border-indigo-500 text-indigo-400 bg-slate-900/60 rounded-t-lg'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bug className="w-4 h-4" />
          Anomalies & Defects ({report.anomalies.length})
        </button>

        <button
          onClick={() => setActiveTab('retro')}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'retro'
              ? 'border-indigo-500 text-indigo-400 bg-slate-900/60 rounded-t-lg'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ThumbsUp className="w-4 h-4" />
          Process Retrospective ({report.retroItems.length})
        </button>

        <button
          onClick={() => setActiveTab('metadata')}
          className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'metadata'
              ? 'border-indigo-500 text-indigo-400 bg-slate-900/60 rounded-t-lg'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings2 className="w-4 h-4" />
          Sprint Details & Verdict
        </button>
      </div>

      {/* TAB 1: TEST CASES TABLE */}
      {activeTab === 'testCases' && (
        <div className="bg-[#151c2e] rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400">
              Editing test cases for current sprint campaign.
            </span>
            <button
              onClick={handleAddTestCase}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Test Case Row
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3 font-semibold w-32">Module / Area</th>
                  <th className="py-2.5 px-3 font-semibold">Test Case Title</th>
                  <th className="py-2.5 px-3 font-semibold w-28">Status</th>
                  <th className="py-2.5 px-3 font-semibold w-24">Priority</th>
                  <th className="py-2.5 px-3 font-semibold w-28">Tester</th>
                  <th className="py-2.5 px-3 font-semibold">Notes / Failure Reason</th>
                  <th className="py-2.5 px-3 font-semibold w-12 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {report.testCases.map((tc) => (
                  <tr key={tc.id} className="hover:bg-slate-800/50">
                    <td className="p-2">
                      <input
                        type="text"
                        value={tc.module}
                        onChange={(e) => handleUpdateTestCase(tc.id, { module: e.target.value })}
                        className="w-full text-xs font-semibold bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1 focus:ring-1 focus:ring-indigo-500"
                        placeholder="e.g. Checkout"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={tc.testCaseName}
                        onChange={(e) => handleUpdateTestCase(tc.id, { testCaseName: e.target.value })}
                        className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-100 rounded px-2 py-1 focus:ring-1 focus:ring-indigo-500"
                        placeholder="Test case description"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={tc.status}
                        onChange={(e) => handleUpdateTestCase(tc.id, { status: e.target.value as TestStatus })}
                        className={`w-full text-xs font-bold rounded px-2 py-1 border focus:ring-1 focus:ring-indigo-500 ${
                          tc.status === 'passed' ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40' : tc.status === 'ongoing' ? 'bg-blue-950/60 text-blue-300 border-blue-500/40' : tc.status === 'blocked' ? 'bg-amber-950/60 text-amber-300 border-amber-500/40' : tc.status === 'failed' ? 'bg-rose-950/60 text-rose-300 border-rose-500/40' : 'bg-slate-900 text-slate-400 border-slate-700'
                        }`}
                      >
                        <option value="passed">Passed</option>
                        <option value="ongoing">Ongoing</option>
                        <option value="blocked">Blocked</option>
                        <option value="failed">Failed</option>
                        <option value="skipped">Skipped</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <select
                        value={tc.priority}
                        onChange={(e) => handleUpdateTestCase(tc.id, { priority: e.target.value as 'high' | 'medium' | 'low' })}
                        className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1"
                      >
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={tc.assignee}
                        onChange={(e) => handleUpdateTestCase(tc.id, { assignee: e.target.value })}
                        className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1"
                        placeholder="Tester Name"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={tc.notes || ''}
                        onChange={(e) => handleUpdateTestCase(tc.id, { notes: e.target.value })}
                        className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-300 rounded px-2 py-1"
                        placeholder="e.g. Bug ref, browser details"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        onClick={() => handleDeleteTestCase(tc.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors"
                        title="Delete Row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ANOMALIES & DEFECTS TABLE */}
      {activeTab === 'anomalies' && (
        <div className="bg-[#151c2e] rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400">
              Track bugs, severity levels, and assigned developers.
            </span>
            <button
              onClick={handleAddAnomaly}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Defect Row
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3 font-semibold w-24">Key / ID</th>
                  <th className="py-2.5 px-3 font-semibold">Defect Title</th>
                  <th className="py-2.5 px-3 font-semibold w-28">Severity</th>
                  <th className="py-2.5 px-3 font-semibold w-28">Status</th>
                  <th className="py-2.5 px-3 font-semibold w-32">Component</th>
                  <th className="py-2.5 px-3 font-semibold w-28">Assigned Dev</th>
                  <th className="py-2.5 px-3 font-semibold">Notes</th>
                  <th className="py-2.5 px-3 font-semibold w-12 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {report.anomalies.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-800/50">
                    <td className="p-2">
                      <input
                        type="text"
                        value={a.key}
                        onChange={(e) => handleUpdateAnomaly(a.id, { key: e.target.value })}
                        className="w-full text-xs font-mono font-bold bg-slate-900 border border-slate-700 text-indigo-400 rounded px-2 py-1"
                        placeholder="BUG-101"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={a.title}
                        onChange={(e) => handleUpdateAnomaly(a.id, { title: e.target.value })}
                        className="w-full text-xs font-medium bg-slate-900 border border-slate-700 text-slate-100 rounded px-2 py-1"
                        placeholder="Defect summary"
                      />
                    </td>
                    <td className="p-2">
                      <select
                        value={a.severity}
                        onChange={(e) => handleUpdateAnomaly(a.id, { severity: e.target.value as AnomalySeverity })}
                        className={`w-full text-xs font-bold rounded px-2 py-1 border ${
                          a.severity === 'blocker' ? 'bg-rose-950/60 text-rose-300 border-rose-500/40' : a.severity === 'critical' ? 'bg-orange-950/60 text-orange-300 border-orange-500/40' : a.severity === 'major' ? 'bg-amber-950/60 text-amber-300 border-amber-500/40' : 'bg-sky-950/60 text-sky-300 border-sky-500/40'
                        }`}
                      >
                        <option value="blocker">Blocker</option>
                        <option value="critical">Critical</option>
                        <option value="major">Major</option>
                        <option value="minor">Minor</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <select
                        value={a.status}
                        onChange={(e) => handleUpdateAnomaly(a.id, { status: e.target.value as AnomalyStatus })}
                        className="w-full text-xs font-medium bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="fixed">Fixed</option>
                        <option value="deferred">Deferred</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={a.component}
                        onChange={(e) => handleUpdateAnomaly(a.id, { component: e.target.value })}
                        className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1"
                        placeholder="API / UI"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={a.assignedTo}
                        onChange={(e) => handleUpdateAnomaly(a.id, { assignedTo: e.target.value })}
                        className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded px-2 py-1"
                        placeholder="Developer"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        value={a.notes || ''}
                        onChange={(e) => handleUpdateAnomaly(a.id, { notes: e.target.value })}
                        className="w-full text-xs bg-slate-900 border border-slate-700 text-slate-300 rounded px-2 py-1"
                        placeholder="Root cause or resolution"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button
                        onClick={() => handleDeleteAnomaly(a.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors"
                        title="Delete Row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PROCESS RETROSPECTIVE */}
      {activeTab === 'retro' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Went Well */}
          <div className="bg-[#151c2e] rounded-2xl border border-emerald-500/30 shadow-xl ring-1 ring-emerald-500/20 p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-emerald-500/20 pb-3">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                <ThumbsUp className="w-4 h-4 text-emerald-400" />
                Things That Went Well
              </h3>
              <button
                onClick={() => handleAddRetro('went_well')}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-500 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Add Win
              </button>
            </div>

            <div className="space-y-3">
              {report.retroItems
                .filter((r) => r.category === 'went_well')
                .map((item) => (
                  <div key={item.id} className="p-3 bg-emerald-950/40 rounded-xl border border-emerald-500/20 space-y-2">
                    <textarea
                      value={item.text}
                      onChange={(e) => handleUpdateRetro(item.id, { text: e.target.value })}
                      rows={2}
                      className="w-full text-xs bg-slate-900 border border-emerald-500/30 text-emerald-100 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500"
                      placeholder="What went well in the test process..."
                    />
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={item.owner || ''}
                        onChange={(e) => handleUpdateRetro(item.id, { owner: e.target.value })}
                        className="text-[11px] bg-slate-900 border border-emerald-500/30 text-emerald-200 rounded px-2 py-1 w-48"
                        placeholder="Owner / Contributor"
                      />
                      <button
                        onClick={() => handleDeleteRetro(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Things to Involve & Improve */}
          <div className="bg-[#151c2e] rounded-2xl border border-amber-500/30 shadow-xl ring-1 ring-amber-500/20 p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-amber-500/20 pb-3">
              <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-amber-400" />
                Things to Involve & Improve
              </h3>
              <button
                onClick={() => handleAddRetro('to_improve')}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-amber-600 text-white rounded hover:bg-amber-500 shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Add Improvement
              </button>
            </div>

            <div className="space-y-3">
              {report.retroItems
                .filter((r) => r.category === 'to_improve' || r.category === 'action_item')
                .map((item) => (
                  <div key={item.id} className="p-3 bg-amber-950/40 rounded-xl border border-amber-500/20 space-y-2">
                    <textarea
                      value={item.text}
                      onChange={(e) => handleUpdateRetro(item.id, { text: e.target.value })}
                      rows={2}
                      className="w-full text-xs bg-slate-900 border border-amber-500/30 text-amber-100 rounded-lg p-2 focus:ring-1 focus:ring-amber-500"
                      placeholder="What should be improved / involved next sprint..."
                    />
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        value={item.owner || ''}
                        onChange={(e) => handleUpdateRetro(item.id, { owner: e.target.value })}
                        className="text-[11px] bg-slate-900 border border-amber-500/30 text-amber-200 rounded px-2 py-1 w-48"
                        placeholder="Involved Person / Action Lead"
                      />
                      <button
                        onClick={() => handleDeleteRetro(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SPRINT METADATA & VERDICT */}
      {activeTab === 'metadata' && (
        <div className="bg-[#151c2e] rounded-2xl border border-slate-700/80 shadow-xl ring-1 ring-white/10 p-6 max-w-3xl space-y-5">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
            Campaign Metadata & Executive Settings
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Sprint Campaign Name</label>
              <input
                type="text"
                value={report.metadata.sprintName}
                onChange={(e) => handleUpdateMetadata({ sprintName: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold"
                placeholder="e.g. Sprint 24 - Checkout"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Target Release Version</label>
              <input
                type="text"
                value={report.metadata.targetRelease}
                onChange={(e) => handleUpdateMetadata({ targetRelease: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200"
                placeholder="e.g. v2.8.0-RC1"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Campaign Date</label>
              <input
                type="text"
                value={report.metadata.campaignDate}
                onChange={(e) => handleUpdateMetadata({ campaignDate: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200"
                placeholder="e.g. August 28, 2026"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Quality Release Verdict</label>
              <select
                value={report.metadata.verdict}
                onChange={(e) => handleUpdateMetadata({ verdict: e.target.value as VerdictStatus })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-bold"
              >
                <option value="GO">RELEASE GO (Approved)</option>
                <option value="GO_WITH_RISKS">GO WITH RISKS (Approved with caveats)</option>
                <option value="NO_GO">RELEASE NO-GO (Blocked)</option>
                <option value="UNDER_EVALUATION">UNDER EVALUATION</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Target Pass Rate (%)</label>
              <input
                type="number"
                value={report.metadata.targetPassRate}
                onChange={(e) => handleUpdateMetadata({ targetPassRate: Number(e.target.value) })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold"
                min={0}
                max={100}
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Test Manager Name</label>
              <input
                type="text"
                value={report.metadata.testManager}
                onChange={(e) => handleUpdateMetadata({ testManager: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200"
                placeholder="Alex Morgan (QA Lead)"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Development Lead</label>
              <input
                type="text"
                value={report.metadata.devLead}
                onChange={(e) => handleUpdateMetadata({ devLead: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200"
                placeholder="Sarah Chen"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-300 block mb-1">Product Owner</label>
              <input
                type="text"
                value={report.metadata.productOwner}
                onChange={(e) => handleUpdateMetadata({ productOwner: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-slate-200"
                placeholder="David Miller"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1 text-xs">
              Executive Summary & Assessment Statement
            </label>
            <textarea
              rows={3}
              value={report.metadata.summaryNotes}
              onChange={(e) => handleUpdateMetadata({ summaryNotes: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs text-slate-200 focus:ring-2 focus:ring-indigo-500"
              placeholder="Highlight key results, remaining risks, or critical milestones for leadership."
            />
          </div>
        </div>
      )}

      {/* QUICK IMPORT MODAL */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151c2e] rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-700 space-y-4 animate-scaleUp text-slate-100">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  Paste & Import Spreadsheet Table
                </h3>
                <p className="text-xs text-slate-400">
                  Copy rows from Excel, Google Sheets, Jira or CSV and paste here.
                </p>
              </div>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-slate-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold text-slate-300">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importType"
                  checked={importTarget === 'testCases'}
                  onChange={() => setImportTarget('testCases')}
                />
                Import as Test Execution Cases
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importType"
                  checked={importTarget === 'anomalies'}
                  onChange={() => setImportTarget('anomalies')}
                />
                Import as Anomalies / Defects
              </label>
            </div>

            <textarea
              rows={8}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={`Paste your table rows here...\n\nExample for Test Cases:\nCheckout\tApply discount coupon\tPassed\tElena\nPayments\tPayPal conversion error\tBlocked\tElena\nShipping\tTax duty calculation\tFailed\tKenji`}
              className="w-full font-mono text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handlePerformImport}
                disabled={!pasteText.trim()}
                className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Parse & Append Rows
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
