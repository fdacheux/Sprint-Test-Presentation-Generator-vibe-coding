import { TestCaseRow, AnomalyItem, TestStatus, AnomalySeverity } from '../types';
import { sanitizeText, validateTestStatus, validateAnomalySeverity } from './security';

const MAX_IMPORT_ROWS = 500;

export function parseRawTableToTestCases(text: string): TestCaseRow[] {
  const cleanInput = sanitizeText(text, 100000);
  const lines = cleanInput.trim().split('\n').filter(l => l.trim().length > 0).slice(0, MAX_IMPORT_ROWS);
  if (lines.length === 0) return [];

  const results: TestCaseRow[] = [];
  
  // Check if first line is a header
  const firstLineLower = lines[0].toLowerCase();
  const hasHeader = firstLineLower.includes('test') || firstLineLower.includes('module') || firstLineLower.includes('status') || firstLineLower.includes('name');
  const dataLines = hasHeader ? lines.slice(1) : lines;

  dataLines.forEach((line, index) => {
    // Determine delimiter: tab or comma or pipe (|)
    let tokens: string[] = [];
    if (line.includes('\t')) {
      tokens = line.split('\t').map(t => sanitizeText(t.trim(), 200));
    } else if (line.includes('|')) {
      tokens = line.split('|').map(t => sanitizeText(t.trim(), 200)).filter(t => t.length > 0);
    } else if (line.includes(',')) {
      tokens = line.split(',').map(t => sanitizeText(t.trim(), 200));
    } else {
      tokens = [sanitizeText(line.trim(), 200)];
    }

    if (tokens.length === 0) return;

    let module = 'General';
    let testName = `Test Case #${index + 1}`;
    let status: TestStatus = 'passed';
    let assignee = 'QA';
    let notes = '';

    if (tokens.length >= 3) {
      module = tokens[0] || 'General';
      testName = tokens[1] || `Test Case #${index + 1}`;
      const statusRaw = tokens[2].toLowerCase();
      if (statusRaw.includes('pass') || statusRaw.includes('success') || statusRaw.includes('ok') || statusRaw.includes('done')) status = 'passed';
      else if (statusRaw.includes('fail') || statusRaw.includes('ko') || statusRaw.includes('error')) status = 'failed';
      else if (statusRaw.includes('block')) status = 'blocked';
      else if (statusRaw.includes('ongo') || statusRaw.includes('prog') || statusRaw.includes('wip') || statusRaw.includes('run')) status = 'ongoing';
      else if (statusRaw.includes('skip') || statusRaw.includes('untested') || statusRaw.includes('todo')) status = 'skipped';
      else status = validateTestStatus(tokens[2]);
      
      if (tokens.length >= 4) assignee = tokens[3] || 'QA';
      if (tokens.length >= 5) notes = tokens.slice(4).join('; ');
    } else if (tokens.length === 2) {
      testName = tokens[0];
      const statusRaw = tokens[1].toLowerCase();
      if (statusRaw.includes('pass') || statusRaw.includes('success') || statusRaw.includes('ok')) status = 'passed';
      else if (statusRaw.includes('fail')) status = 'failed';
      else if (statusRaw.includes('block')) status = 'blocked';
      else if (statusRaw.includes('ongo') || statusRaw.includes('wip')) status = 'ongoing';
      else if (statusRaw.includes('skip')) status = 'skipped';
      else status = validateTestStatus(tokens[1]);
    } else {
      testName = tokens[0];
    }

    results.push({
      id: `tc-imported-${Date.now()}-${index}`,
      module: sanitizeText(module, 60),
      testCaseName: sanitizeText(testName, 150),
      status,
      anomalyCount: status === 'failed' || status === 'blocked' ? 1 : 0,
      priority: 'medium',
      assignee: sanitizeText(assignee, 60),
      notes: sanitizeText(notes, 250)
    });
  });

  return results;
}

export function parseRawTableToAnomalies(text: string): AnomalyItem[] {
  const cleanInput = sanitizeText(text, 100000);
  const lines = cleanInput.trim().split('\n').filter(l => l.trim().length > 0).slice(0, MAX_IMPORT_ROWS);
  if (lines.length === 0) return [];

  const results: AnomalyItem[] = [];
  const firstLineLower = lines[0].toLowerCase();
  const hasHeader = firstLineLower.includes('key') || firstLineLower.includes('bug') || firstLineLower.includes('title') || firstLineLower.includes('severity');
  const dataLines = hasHeader ? lines.slice(1) : lines;

  dataLines.forEach((line, index) => {
    let tokens: string[] = [];
    if (line.includes('\t')) tokens = line.split('\t').map(t => sanitizeText(t.trim(), 200));
    else if (line.includes('|')) tokens = line.split('|').map(t => sanitizeText(t.trim(), 200)).filter(t => t.length > 0);
    else if (line.includes(',')) tokens = line.split(',').map(t => sanitizeText(t.trim(), 200));
    else tokens = [sanitizeText(line.trim(), 200)];

    if (tokens.length === 0) return;

    let key = `BUG-${100 + index}`;
    let title = tokens[0] || 'Anomaly title';
    let severity: AnomalySeverity = 'major';
    let component = 'Core';
    let reportedBy = 'QA Team';
    let assignedTo = 'Dev Team';

    if (tokens.length >= 3) {
      key = tokens[0].toUpperCase().startsWith('BUG') || tokens[0].toUpperCase().startsWith('ANOM') || tokens[0].toUpperCase().startsWith('JIRA') ? tokens[0] : `BUG-${100 + index}`;
      title = tokens[1] || 'Anomaly description';
      const sevRaw = tokens[2].toLowerCase();
      if (sevRaw.includes('block')) severity = 'blocker';
      else if (sevRaw.includes('crit')) severity = 'critical';
      else if (sevRaw.includes('min') || sevRaw.includes('low')) severity = 'minor';
      else severity = validateAnomalySeverity(tokens[2]);

      if (tokens.length >= 4) component = tokens[3] || 'Core';
      if (tokens.length >= 5) assignedTo = tokens[4] || 'Dev Team';
    } else if (tokens.length === 2) {
      key = tokens[0];
      title = tokens[1];
    }

    results.push({
      id: `an-imported-${Date.now()}-${index}`,
      key: sanitizeText(key, 30),
      title: sanitizeText(title, 150),
      severity,
      status: 'open',
      component: sanitizeText(component, 60),
      reportedBy: sanitizeText(reportedBy, 60),
      assignedTo: sanitizeText(assignedTo, 60),
      notes: ''
    });
  });

  return results;
}
