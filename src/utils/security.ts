import {
  SprintTestReport,
  TestCaseRow,
  AnomalyItem,
  RetroItem,
  SprintMetadata,
  TestStatus,
  AnomalySeverity,
  AnomalyStatus,
  VerdictStatus,
  RetroCategory
} from '../types';
import { defaultSprintData } from '../data/sampleData';

/**
 * Security & Sanitization Utilities aligned with ANSSI web application recommendations:
 * - Neutralizes Formula Injection (CSV / Excel / DDE attacks)
 * - Sanitizes untrusted text to prevent XSS and control character injection
 * - Validates and enforces schema typing on localStorage and imported JSON
 * - Prevents path traversal and illegal characters in generated filenames
 */

const MAX_STRING_LENGTH = 1000;
const MAX_ROWS = 500;

/**
 * Strips dangerous HTML tags and control characters from untrusted user strings
 */
export function sanitizeText(input: unknown, maxLength = MAX_STRING_LENGTH): string {
  if (typeof input !== 'string') {
    if (input === null || input === undefined) return '';
    return String(input).slice(0, maxLength);
  }

  // Remove null bytes and non-printable control characters except newline & tab
  let clean = input.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // Strip potential script / iframe / style injection tokens
  clean = clean
    .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/<\s*iframe[^>]*>[\s\S]*?<\s*\/\s*iframe\s*>/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '');

  return clean.slice(0, maxLength).trim();
}

/**
 * Neutralizes CSV/Spreadsheet Formula Injection (CWE-1236 / ANSSI Spreadsheet Injection)
 * Prefix dangerous formula starters (=, +, -, @, \t, \r, |) with an apostrophe if present.
 */
export function sanitizeForFormulaExport(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  const dangerousChars = ['=', '+', '-', '@', '\t', '\r', '%', '|'];
  if (dangerousChars.some((char) => trimmed.startsWith(char))) {
    return `'${trimmed}`;
  }
  return trimmed;
}

/**
 * Sanitizes and cleans filenames for secure downloads
 */
export function sanitizeFilename(name: string, fallback = 'sprint_report'): string {
  if (!name) return fallback;
  // Strip path traversal sequences like ../ or slashes
  const clean = name
    .replace(/[\/\\:*?"<>|]/g, '_')
    .replace(/\.\.+/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 80);
  return clean || fallback;
}

/**
 * Validates test status with fallback
 */
export function validateTestStatus(status: unknown): TestStatus {
  const valid: TestStatus[] = ['passed', 'failed', 'blocked', 'ongoing', 'skipped'];
  if (typeof status === 'string' && valid.includes(status as TestStatus)) {
    return status as TestStatus;
  }
  return 'passed';
}

/**
 * Validates anomaly severity with fallback
 */
export function validateAnomalySeverity(severity: unknown): AnomalySeverity {
  const valid: AnomalySeverity[] = ['blocker', 'critical', 'major', 'minor'];
  if (typeof severity === 'string' && valid.includes(severity as AnomalySeverity)) {
    return severity as AnomalySeverity;
  }
  return 'major';
}

/**
 * Validates anomaly status with fallback
 */
export function validateAnomalyStatus(status: unknown): AnomalyStatus {
  const valid: AnomalyStatus[] = ['open', 'in_progress', 'fixed', 'deferred', 'rejected'];
  if (typeof status === 'string' && valid.includes(status as AnomalyStatus)) {
    return status as AnomalyStatus;
  }
  return 'open';
}

/**
 * Validates verdict status with fallback
 */
export function validateVerdictStatus(verdict: unknown): VerdictStatus {
  const valid: VerdictStatus[] = ['GO', 'GO_WITH_RISKS', 'NO_GO', 'UNDER_EVALUATION'];
  if (typeof verdict === 'string' && valid.includes(verdict as VerdictStatus)) {
    return verdict as VerdictStatus;
  }
  return 'GO_WITH_RISKS';
}

/**
 * Runtime schema validator for SprintTestReport payloads (localStorage & imported JSON)
 */
export function validateAndSanitizeReport(raw: unknown): SprintTestReport {
  if (!raw || typeof raw !== 'object') {
    return defaultSprintData;
  }

  const obj = raw as Record<string, unknown>;

  // Validate Metadata
  const rawMeta = (obj.metadata && typeof obj.metadata === 'object' ? obj.metadata : {}) as Record<string, unknown>;
  const metadata: SprintMetadata = {
    sprintName: sanitizeText(rawMeta.sprintName || defaultSprintData.metadata.sprintName, 100),
    targetRelease: sanitizeText(rawMeta.targetRelease || defaultSprintData.metadata.targetRelease, 50),
    campaignDate: sanitizeText(rawMeta.campaignDate || defaultSprintData.metadata.campaignDate, 50),
    testManager: sanitizeText(rawMeta.testManager || defaultSprintData.metadata.testManager, 80),
    devLead: sanitizeText(rawMeta.devLead || defaultSprintData.metadata.devLead, 80),
    productOwner: sanitizeText(rawMeta.productOwner || defaultSprintData.metadata.productOwner, 80),
    summaryNotes: sanitizeText(rawMeta.summaryNotes || defaultSprintData.metadata.summaryNotes, 1000),
    targetPassRate:
      typeof rawMeta.targetPassRate === 'number' && rawMeta.targetPassRate >= 0 && rawMeta.targetPassRate <= 100
        ? rawMeta.targetPassRate
        : defaultSprintData.metadata.targetPassRate,
    verdict: validateVerdictStatus(rawMeta.verdict)
  };

  // Validate Test Cases
  const rawTestCases = Array.isArray(obj.testCases) ? obj.testCases.slice(0, MAX_ROWS) : [];
  const testCases: TestCaseRow[] = rawTestCases.map((tc, index) => {
    const item = (tc && typeof tc === 'object' ? tc : {}) as Record<string, unknown>;
    return {
      id: sanitizeText(item.id || `tc-sanitized-${index}`, 50),
      module: sanitizeText(item.module || 'General', 60),
      testCaseName: sanitizeText(item.testCaseName || `Test Case #${index + 1}`, 150),
      status: validateTestStatus(item.status),
      anomalyCount:
        typeof item.anomalyCount === 'number' && item.anomalyCount >= 0 ? Math.min(item.anomalyCount, 100) : 0,
      priority: ['high', 'medium', 'low'].includes(item.priority as string)
        ? (item.priority as 'high' | 'medium' | 'low')
        : 'medium',
      assignee: sanitizeText(item.assignee || 'QA', 60),
      notes: sanitizeText(item.notes || '', 250)
    };
  });

  // Validate Anomalies
  const rawAnomalies = Array.isArray(obj.anomalies) ? obj.anomalies.slice(0, MAX_ROWS) : [];
  const anomalies: AnomalyItem[] = rawAnomalies.map((an, index) => {
    const item = (an && typeof an === 'object' ? an : {}) as Record<string, unknown>;
    return {
      id: sanitizeText(item.id || `an-sanitized-${index}`, 50),
      key: sanitizeText(item.key || `BUG-${100 + index}`, 30),
      title: sanitizeText(item.title || 'Defect title', 150),
      severity: validateAnomalySeverity(item.severity),
      status: validateAnomalyStatus(item.status),
      component: sanitizeText(item.component || 'Core', 60),
      reportedBy: sanitizeText(item.reportedBy || 'QA', 60),
      assignedTo: sanitizeText(item.assignedTo || 'Developer', 60),
      notes: sanitizeText(item.notes || '', 250)
    };
  });

  // Validate Retrospectives
  const rawRetro = Array.isArray(obj.retroItems) ? obj.retroItems.slice(0, MAX_ROWS) : [];
  const retroItems: RetroItem[] = rawRetro.map((r, index) => {
    const item = (r && typeof r === 'object' ? r : {}) as Record<string, unknown>;
    const category: RetroCategory = ['went_well', 'to_improve', 'action_item', 'risk'].includes(
      item.category as string
    )
      ? (item.category as RetroCategory)
      : 'went_well';
    return {
      id: sanitizeText(item.id || `retro-sanitized-${index}`, 50),
      category,
      text: sanitizeText(item.text || '', 300),
      owner: sanitizeText(item.owner || '', 60),
      impact: ['high', 'medium', 'low'].includes(item.impact as string)
        ? (item.impact as 'high' | 'medium' | 'low')
        : 'medium'
    };
  });

  return {
    metadata,
    testCases: testCases.length > 0 ? testCases : defaultSprintData.testCases,
    anomalies,
    retroItems
  };
}

/**
 * Secure file downloader using temporary Blob object URLs with automatic memory revocation
 */
export function triggerSecureDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const objectUrl = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');
  downloadLink.href = objectUrl;
  downloadLink.download = sanitizeFilename(filename);
  document.body.appendChild(downloadLink);
  downloadLink.click();

  // Cleanup immediately to prevent memory leak and revoke URL
  setTimeout(() => {
    downloadLink.remove();
    URL.revokeObjectURL(objectUrl);
  }, 200);
}
