import { SprintTestReport, TestCaseRow, AnomalyItem } from '../types';

export interface CampaignMetrics {
  totalTests: number;
  passed: number;
  failed: number;
  blocked: number;
  ongoing: number;
  skipped: number;
  
  // Percentages
  passRate: number; // passed / total executed (passed + failed + blocked)
  overallCompletionRate: number; // (passed + failed + skipped) / total
  
  // Anomalies
  totalAnomalies: number;
  blockerCount: number;
  criticalCount: number;
  majorCount: number;
  minorCount: number;
  
  openAnomalies: number;
  inProgressAnomalies: number;
  fixedAnomalies: number;
  deferredAnomalies: number;
  
  // Health Score (0 - 100)
  healthScore: number;
  
  // Module Breakdowns
  moduleStats: Array<{
    module: string;
    total: number;
    passed: number;
    failed: number;
    blocked: number;
    ongoing: number;
    skipped: number;
    passPercentage: number;
  }>;
}

export function computeMetrics(report: SprintTestReport): CampaignMetrics {
  const { testCases, anomalies } = report;
  const totalTests = testCases.length;

  let passed = 0;
  let failed = 0;
  let blocked = 0;
  let ongoing = 0;
  let skipped = 0;

  const moduleMap: Record<string, {
    total: number;
    passed: number;
    failed: number;
    blocked: number;
    ongoing: number;
    skipped: number;
  }> = {};

  for (const tc of testCases) {
    if (tc.status === 'passed') passed++;
    else if (tc.status === 'failed') failed++;
    else if (tc.status === 'blocked') blocked++;
    else if (tc.status === 'ongoing') ongoing++;
    else if (tc.status === 'skipped') skipped++;

    const modName = tc.module?.trim() || 'General / Core';
    if (!moduleMap[modName]) {
      moduleMap[modName] = { total: 0, passed: 0, failed: 0, blocked: 0, ongoing: 0, skipped: 0 };
    }
    moduleMap[modName].total++;
    if (tc.status === 'passed') moduleMap[modName].passed++;
    else if (tc.status === 'failed') moduleMap[modName].failed++;
    else if (tc.status === 'blocked') moduleMap[modName].blocked++;
    else if (tc.status === 'ongoing') moduleMap[modName].ongoing++;
    else if (tc.status === 'skipped') moduleMap[modName].skipped++;
  }

  const evaluatedTests = passed + failed + blocked;
  const passRate = evaluatedTests > 0 ? Math.round((passed / evaluatedTests) * 100) : (totalTests > 0 ? 0 : 100);
  const overallCompletionRate = totalTests > 0 ? Math.round(((passed + failed + skipped) / totalTests) * 100) : 0;

  // Anomalies calculation
  const totalAnomalies = anomalies.length;
  let blockerCount = 0;
  let criticalCount = 0;
  let majorCount = 0;
  let minorCount = 0;

  let openAnomalies = 0;
  let inProgressAnomalies = 0;
  let fixedAnomalies = 0;
  let deferredAnomalies = 0;

  for (const a of anomalies) {
    if (a.severity === 'blocker') blockerCount++;
    else if (a.severity === 'critical') criticalCount++;
    else if (a.severity === 'major') majorCount++;
    else if (a.severity === 'minor') minorCount++;

    if (a.status === 'open') openAnomalies++;
    else if (a.status === 'in_progress') inProgressAnomalies++;
    else if (a.status === 'fixed') fixedAnomalies++;
    else if (a.status === 'deferred') deferredAnomalies++;
  }

  // Health calculation score
  // Start with pass rate, penalize heavily for open blockers (-25 each) and open criticals (-15 each)
  let healthScore = passRate;
  const activeBlockers = anomalies.filter(a => a.severity === 'blocker' && a.status !== 'fixed').length;
  const activeCriticals = anomalies.filter(a => a.severity === 'critical' && a.status !== 'fixed').length;
  const activeMajors = anomalies.filter(a => a.severity === 'major' && a.status !== 'fixed').length;

  healthScore -= (activeBlockers * 25);
  healthScore -= (activeCriticals * 12);
  healthScore -= (activeMajors * 5);
  if (healthScore < 0) healthScore = 0;
  if (healthScore > 100) healthScore = 100;
  if (totalTests === 0) healthScore = 100;

  const moduleStats = Object.entries(moduleMap).map(([module, stats]) => {
    const executed = stats.passed + stats.failed + stats.blocked;
    const pct = executed > 0 ? Math.round((stats.passed / executed) * 100) : 0;
    return {
      module,
      ...stats,
      passPercentage: pct
    };
  });

  return {
    totalTests,
    passed,
    failed,
    blocked,
    ongoing,
    skipped,
    passRate,
    overallCompletionRate,
    totalAnomalies,
    blockerCount,
    criticalCount,
    majorCount,
    minorCount,
    openAnomalies,
    inProgressAnomalies,
    fixedAnomalies,
    deferredAnomalies,
    healthScore,
    moduleStats
  };
}

export function getVerdictBadgeInfo(verdict: string) {
  switch (verdict) {
    case 'GO':
      return {
        label: 'RELEASE GO',
        badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        dotClass: 'bg-emerald-500',
        description: 'All acceptance criteria met with zero critical blockers.'
      };
    case 'GO_WITH_RISKS':
      return {
        label: 'GO WITH RISKS',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
        dotClass: 'bg-amber-500',
        description: 'Release approved with known minor caveats & hotfix mitigation.'
      };
    case 'NO_GO':
      return {
        label: 'RELEASE NO-GO',
        badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
        dotClass: 'bg-rose-500',
        description: 'Unresolved blocker or critical defects prevent safe deployment.'
      };
    default:
      return {
        label: 'UNDER EVALUATION',
        badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
        dotClass: 'bg-slate-500',
        description: 'Campaign execution currently active or pending final sign-off.'
      };
  }
}
