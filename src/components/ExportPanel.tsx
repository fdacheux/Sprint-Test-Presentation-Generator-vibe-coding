import React, { useState } from 'react';
import {
  Printer,
  Copy,
  Check,
  Download,
  Share2,
  FileSpreadsheet,
  MessageSquare,
  Sparkles,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { SprintTestReport } from '../types';
import { CampaignMetrics, getVerdictBadgeInfo } from '../utils/metrics';
import { sanitizeForFormulaExport, triggerSecureDownload, sanitizeText } from '../utils/security';

interface ExportPanelProps {
  report: SprintTestReport;
  metrics: CampaignMetrics;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({ report, metrics }) => {
  const [copiedType, setCopiedType] = useState<string | null>(null);

  const verdictInfo = getVerdictBadgeInfo(report.metadata.verdict);

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJSON = () => {
    const jsonContent = JSON.stringify(report, null, 2);
    triggerSecureDownload(
      jsonContent,
      `${report.metadata.sprintName}_test_report.json`,
      'application/json'
    );
  };

  const handleDownloadCSV = () => {
    const headers = ['Module', 'TestCase', 'Status', 'Priority', 'Assignee', 'Notes'];
    const rows = report.testCases.map((tc) => [
      `"${sanitizeForFormulaExport(tc.module).replace(/"/g, '""')}"`,
      `"${sanitizeForFormulaExport(tc.testCaseName).replace(/"/g, '""')}"`,
      `"${tc.status}"`,
      `"${tc.priority}"`,
      `"${sanitizeForFormulaExport(tc.assignee).replace(/"/g, '""')}"`,
      `"${sanitizeForFormulaExport(tc.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    triggerSecureDownload(
      csvContent,
      `${report.metadata.sprintName}_test_cases.csv`,
      'text/csv'
    );
  };

  // Generate Confluence / Markdown Report with neutralized formula injection
  const generateMarkdownReport = () => {
    const wentWell = report.retroItems
      .filter((i) => i.category === 'went_well')
      .map((i) => `- ${sanitizeText(i.text)} (${sanitizeText(i.owner || 'Team')})`)
      .join('\n');
    const toImprove = report.retroItems
      .filter((i) => i.category === 'to_improve')
      .map((i) => `- ${sanitizeText(i.text)} (${sanitizeText(i.owner || 'Team')})`)
      .join('\n');
    const actions = report.retroItems
      .filter((i) => i.category === 'action_item')
      .map((i) => `- [ ] ${sanitizeText(i.text)} (Owner: ${sanitizeText(i.owner || 'TBD')})`)
      .join('\n');

    return `# 🧪 Test Campaign Summary: ${sanitizeText(report.metadata.sprintName)}
**Target Release:** ${sanitizeText(report.metadata.targetRelease)} | **Date:** ${sanitizeText(report.metadata.campaignDate)}
**Test Lead:** ${sanitizeText(report.metadata.testManager)} | **Dev Lead:** ${sanitizeText(report.metadata.devLead)}
**Release Verdict:** ${verdictInfo.label} (${verdictInfo.description})

---

## 📊 Key Execution Metrics
- **Pass Rate:** ${metrics.passRate}% (Target: ${report.metadata.targetPassRate}%)
- **Total Test Cases:** ${metrics.totalTests} (Passed: ${metrics.passed}, Ongoing: ${metrics.ongoing}, Blocked: ${metrics.blocked}, Failed: ${metrics.failed}, Skipped: ${metrics.skipped})
- **Defects Detected:** ${metrics.totalAnomalies} Total (Blockers: ${metrics.blockerCount}, Critical: ${metrics.criticalCount}, Major: ${metrics.majorCount}, Minor: ${metrics.minorCount})
- **Quality Health Score:** ${metrics.healthScore}/100

---

## 🛑 Active Anomalies & Blockers
${report.anomalies.map((a) => `- **[${a.severity.toUpperCase()}] ${sanitizeText(a.key)}**: ${sanitizeText(a.title)} (Status: ${a.status}, Assignee: ${sanitizeText(a.assignedTo)})`).join('\n')}

---

## 💡 Sprint Process Retrospective
### What Went Well
${wentWell || '- No items recorded'}

### Things to Involve & Improve
${toImprove || '- No items recorded'}

### Agreed Action Items
${actions || '- No items recorded'}

---
*Report generated via Sprint Test Presentation App (ANSSI-Hardened Export)*
`;
  };

  // Generate Slack / Teams snippet
  const generateSlackMessage = () => {
    return `🚨 *Sprint Test Campaign Results - ${sanitizeText(report.metadata.sprintName)}* 🚨
• *Verdict:* *${verdictInfo.label}*
• *Pass Rate:* ${metrics.passRate}% (${metrics.passed}/${metrics.passed + metrics.failed + metrics.blocked} executed)
• *Execution:* ${metrics.totalTests} total tests (${metrics.passed} Pass | ${metrics.ongoing} Run | ${metrics.blocked} Block | ${metrics.failed} Fail)
• *Defects:* ${metrics.totalAnomalies} total (${metrics.blockerCount} Blockers, ${metrics.criticalCount} Critical, ${metrics.fixedAnomalies} Fixed)
• *Notes:* ${sanitizeText(report.metadata.summaryNotes)}

👉 Full presentation deck available in Sprint Review meeting.`;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-[#151c2e] rounded-2xl p-6 border border-slate-700/80 shadow-xl ring-1 ring-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white">Export & Presentation Sharing</h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
              <ShieldCheck className="w-3.5 h-3.5" />
              Formula & Injection Protected
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Export to PDF, sanitized CSV spreadsheet, Markdown for Confluence/Jira, or quick summary to Slack.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print / PDF
          </button>
          <button
            onClick={handleDownloadCSV}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-emerald-300 rounded-lg border border-slate-700 transition-colors"
            title="Download CSV sanitized against spreadsheet formula injection"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Download CSV
          </button>
          <button
            onClick={handleDownloadJSON}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-lg border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download JSON
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Slack / Teams Announcement */}
        <div className="bg-[#151c2e] rounded-2xl p-6 border border-slate-700/80 shadow-xl ring-1 ring-white/10 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                Slack / Teams Message
              </h3>
              <button
                onClick={() => handleCopy(generateSlackMessage(), 'slack')}
                className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700"
              >
                {copiedType === 'slack' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedType === 'slack' ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <pre className="text-[11px] font-mono bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-slate-300 whitespace-pre-wrap max-h-56 overflow-y-auto">
              {generateSlackMessage()}
            </pre>
          </div>
        </div>

        {/* Markdown / Confluence / Jira */}
        <div className="bg-[#151c2e] rounded-2xl p-6 border border-slate-700/80 shadow-xl ring-1 ring-white/10 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                Markdown / Confluence Wiki
              </h3>
              <button
                onClick={() => handleCopy(generateMarkdownReport(), 'markdown')}
                className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700"
              >
                {copiedType === 'markdown' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedType === 'markdown' ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <pre className="text-[11px] font-mono bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-slate-300 whitespace-pre-wrap max-h-56 overflow-y-auto">
              {generateMarkdownReport()}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

