import { SprintTestReport } from '../types';

export const defaultSprintData: SprintTestReport = {
  metadata: {
    sprintName: 'Sprint 34 - Core Checkout & Payment Revamp',
    targetRelease: 'v2.8.0-RC3',
    campaignDate: 'August 28, 2026',
    testManager: 'Alex Morgan (QA Lead)',
    devLead: 'Sarah Chen (Senior Tech Lead)',
    productOwner: 'David Miller (Principal PM)',
    verdict: 'GO_WITH_RISKS',
    targetPassRate: 92,
    summaryNotes: 'Main checkout flow and Stripe 3DS2 passed successfully across Web & iOS. 1 minor blocker remains on PayPal multi-currency checkout under edge cases, scheduled for hotfix branch.'
  },
  testCases: [
    {
      id: 'tc-1',
      module: 'Checkout / Cart',
      testCaseName: 'Apply valid promo discount code & recalculate VAT',
      status: 'passed',
      anomalyCount: 0,
      priority: 'high',
      assignee: 'Elena R.',
      notes: 'Passed on Chromium 128, Safari 18, Firefox 130'
    },
    {
      id: 'tc-2',
      module: 'Checkout / Cart',
      testCaseName: 'Empty cart persistence on browser reload',
      status: 'passed',
      anomalyCount: 0,
      priority: 'medium',
      assignee: 'Elena R.',
      notes: 'Local storage correctly synchronized'
    },
    {
      id: 'tc-3',
      module: 'Payments / Stripe',
      testCaseName: 'Credit card 3DS2 Strong Customer Authentication',
      status: 'passed',
      anomalyCount: 0,
      priority: 'high',
      assignee: 'Marco T.',
      notes: 'All 6 test card challenges verified'
    },
    {
      id: 'tc-4',
      module: 'Payments / Stripe',
      testCaseName: 'Expired card error handling and field highlight',
      status: 'passed',
      anomalyCount: 0,
      priority: 'medium',
      assignee: 'Marco T.',
      notes: 'Clear UX feedback displayed'
    },
    {
      id: 'tc-5',
      module: 'Payments / PayPal',
      testCaseName: 'Multi-currency checkout with GBP/EUR conversion rate',
      status: 'blocked',
      anomalyCount: 1,
      priority: 'high',
      assignee: 'Elena R.',
      notes: 'Blocked by Sandbox API rate-limiting and currency mismatch BUG-402'
    },
    {
      id: 'tc-6',
      module: 'Payments / PayPal',
      testCaseName: 'Guest checkout with Instant PayPal payment',
      status: 'ongoing',
      anomalyCount: 0,
      priority: 'medium',
      assignee: 'Elena R.',
      notes: 'Waiting for staging backend restart'
    },
    {
      id: 'tc-7',
      module: 'User Profile / Shipping',
      testCaseName: 'Auto-complete postal address using Google Places API',
      status: 'passed',
      anomalyCount: 0,
      priority: 'high',
      assignee: 'Kenji S.',
      notes: 'Response time < 180ms'
    },
    {
      id: 'tc-8',
      module: 'User Profile / Shipping',
      testCaseName: 'International shipping tax calculation logic',
      status: 'failed',
      anomalyCount: 1,
      priority: 'high',
      assignee: 'Kenji S.',
      notes: 'Calculated 0% duty for Swiss orders instead of 8.1% (BUG-405)'
    },
    {
      id: 'tc-9',
      module: 'Order Confirmation',
      testCaseName: 'Trigger transactional confirmation email with PDF invoice',
      status: 'passed',
      anomalyCount: 0,
      priority: 'high',
      assignee: 'Marco T.',
      notes: 'Webhook delivered within 1.2s'
    },
    {
      id: 'tc-10',
      module: 'Order Confirmation',
      testCaseName: 'Analytics purchase event trigger with item SKU array',
      status: 'passed',
      anomalyCount: 0,
      priority: 'medium',
      assignee: 'Marco T.',
      notes: 'Verified via GA4 debugger'
    },
    {
      id: 'tc-11',
      module: 'Security & Auth',
      testCaseName: 'Session timeout during checkout step 2 redirect',
      status: 'passed',
      anomalyCount: 0,
      priority: 'high',
      assignee: 'Kenji S.',
      notes: 'CSRF token regenerated correctly'
    },
    {
      id: 'tc-12',
      module: 'Performance / Stress',
      testCaseName: 'Simulated 500 concurrent checkout API requests',
      status: 'passed',
      anomalyCount: 0,
      priority: 'medium',
      assignee: 'Alex Morgan',
      notes: '99th percentile response time: 340ms (target < 500ms)'
    },
    {
      id: 'tc-13',
      module: 'Mobile Safari',
      testCaseName: 'Sticky bottom CTA button on iPhone 15 Pro viewport',
      status: 'ongoing',
      anomalyCount: 0,
      priority: 'low',
      assignee: 'Elena R.',
      notes: 'In progress on physical device lab'
    },
    {
      id: 'tc-14',
      module: 'Accessibility (a11y)',
      testCaseName: 'Screen reader navigation through credit card entry fields',
      status: 'failed',
      anomalyCount: 1,
      priority: 'medium',
      assignee: 'Kenji S.',
      notes: 'Missing aria-labelledby on CVV tooltip icon (BUG-409)'
    }
  ],
  anomalies: [
    {
      id: 'an-1',
      key: 'BUG-402',
      title: 'PayPal currency exchange rate fails to sync on multi-currency carts',
      severity: 'blocker',
      status: 'in_progress',
      component: 'Payments / PayPal',
      reportedBy: 'Elena R.',
      assignedTo: 'Dave (Backend)',
      notes: 'Patch prepared, reviewing PR #492'
    },
    {
      id: 'an-2',
      key: 'BUG-405',
      title: 'Swiss VAT calculated at 0% instead of statutory 8.1%',
      severity: 'critical',
      status: 'open',
      component: 'Tax Calculation Engine',
      reportedBy: 'Kenji S.',
      assignedTo: 'Sarah (Tax Service)',
      notes: 'GeoIP ISO mapping table needs Swiss VAT key update'
    },
    {
      id: 'an-3',
      key: 'BUG-409',
      title: 'Missing accessibility labels on CVV tooltip for screen readers',
      severity: 'minor',
      status: 'open',
      component: 'Frontend / Checkout UI',
      reportedBy: 'Kenji S.',
      assignedTo: 'Liam (Frontend)',
      notes: 'Quick 1-line HTML aria fix'
    },
    {
      id: 'an-4',
      key: 'BUG-398',
      title: 'Cart total flicker when rapid-clicking quantity increment button',
      severity: 'minor',
      status: 'fixed',
      component: 'Frontend / Cart',
      reportedBy: 'Elena R.',
      assignedTo: 'Liam (Frontend)',
      notes: 'Debounced API call resolved issue'
    },
    {
      id: 'an-5',
      key: 'BUG-401',
      title: 'Slow response from Address auto-complete on flaky 3G mobile networks',
      severity: 'major',
      status: 'deferred',
      component: 'Google Places Proxy',
      reportedBy: 'Marco T.',
      assignedTo: 'Sarah Chen',
      notes: 'Added client-side timeout fallback'
    }
  ],
  retroItems: [
    {
      id: 'ret-1',
      category: 'went_well',
      text: 'Early QA involvement during Story Grooming caught 4 edge-case payment edge cases before code was written.',
      owner: 'QA Team & Product',
      impact: 'high'
    },
    {
      id: 'ret-2',
      category: 'went_well',
      text: 'Automated Playwright regression suite reduced smoke test execution time from 4 hours to 22 minutes.',
      owner: 'DevOps / Marco T.',
      impact: 'high'
    },
    {
      id: 'ret-3',
      category: 'went_well',
      text: 'Stripe 3DS2 challenge testing was 100% reliable with zero false negatives in staging sandbox.',
      owner: 'Marco T.',
      impact: 'medium'
    },
    {
      id: 'ret-4',
      category: 'to_improve',
      text: 'Test environment staging database was reset twice without QA notice, interrupting active test runs.',
      owner: 'DevOps / Backend Lead',
      impact: 'high'
    },
    {
      id: 'ret-5',
      category: 'to_improve',
      text: 'Third-party PayPal Sandbox rate-limiting created unexpected blocking dependencies on day 8.',
      owner: 'Tech Lead / External Vendors',
      impact: 'medium'
    },
    {
      id: 'ret-6',
      category: 'action_item',
      text: 'Implement automated Slack webhook broadcast 30 mins before any staging database maintenance.',
      owner: 'Sarah Chen (Dev Lead)',
      impact: 'high'
    },
    {
      id: 'ret-7',
      category: 'action_item',
      text: 'Create mock PayPal response server for offline/staging integration testing to remove vendor rate-limits.',
      owner: 'Alex Morgan & Dev Team',
      impact: 'high'
    },
    {
      id: 'ret-8',
      category: 'risk',
      text: 'Swiss VAT tax engine fix must be deployed & verified before opening EU-wide marketing campaigns.',
      owner: 'Product / Compliance',
      impact: 'high'
    }
  ]
};

export const alternativeSprintTemplates: { name: string; description: string; data: SprintTestReport }[] = [
  {
    name: 'E-Commerce Checkout Sprint (Default)',
    description: '14 test cases, Stripe/PayPal payment modules, 5 anomalies, retro items.',
    data: defaultSprintData
  },
  {
    name: 'Mobile App Release (iOS & Android)',
    description: 'Native biometric auth, push notifications, offline sync, crash-free rate.',
    data: {
      metadata: {
        sprintName: 'Sprint 18 - Mobile v4.1 Biometrics & Offline Mode',
        targetRelease: 'Build 4102 (Beta)',
        campaignDate: 'September 2, 2026',
        testManager: 'Clara Vance (QA Manager)',
        devLead: 'Julian Ray (Mobile Lead)',
        productOwner: 'Sophie Dubois (Product Owner)',
        verdict: 'GO',
        targetPassRate: 95,
        summaryNotes: '100% pass rate on FaceID/TouchID security tests. 0 crash incidents logged in 500 device-hour testing session.'
      },
      testCases: [
        { id: 'm-1', module: 'Biometrics', testCaseName: 'FaceID authentication prompt on launch', status: 'passed', anomalyCount: 0, priority: 'high', assignee: 'Clara V.' },
        { id: 'm-2', module: 'Biometrics', testCaseName: 'Fall back to 6-digit PIN on 3 failed attempts', status: 'passed', anomalyCount: 0, priority: 'high', assignee: 'Clara V.' },
        { id: 'm-3', module: 'Offline Mode', testCaseName: 'Queue draft submissions without network', status: 'passed', anomalyCount: 0, priority: 'high', assignee: 'Julian R.' },
        { id: 'm-4', module: 'Offline Mode', testCaseName: 'Automatic sync upon network reconnection', status: 'passed', anomalyCount: 0, priority: 'high', assignee: 'Julian R.' },
        { id: 'm-5', module: 'Push Notifications', testCaseName: 'Deep link navigation to specific order item', status: 'passed', anomalyCount: 0, priority: 'medium', assignee: 'Sam L.' },
        { id: 'm-6', module: 'Push Notifications', testCaseName: 'Badge counter decrement upon viewing message', status: 'passed', anomalyCount: 0, priority: 'low', assignee: 'Sam L.' },
        { id: 'm-7', module: 'Settings', testCaseName: 'Dark mode theme toggle persistence', status: 'passed', anomalyCount: 0, priority: 'low', assignee: 'Clara V.' },
        { id: 'm-8', module: 'Performance', testCaseName: 'Cold startup time under 1.4s on older iPhone 11', status: 'passed', anomalyCount: 0, priority: 'medium', assignee: 'Julian R.' }
      ],
      anomalies: [
        { id: 'an-m1', key: 'MOB-112', title: 'Minor icon clipping on Android 12 with high DPI zoom', severity: 'minor', status: 'fixed', component: 'UI Layout', reportedBy: 'Sam L.', assignedTo: 'Julian R.' },
        { id: 'an-m2', key: 'MOB-118', title: 'Haptic vibration too weak on Samsung Galaxy S23', severity: 'minor', status: 'open', component: 'Haptics Engine', reportedBy: 'Clara V.', assignedTo: 'Julian R.' }
      ],
      retroItems: [
        { id: 'rm-1', category: 'went_well', text: 'Device matrix testing on BrowserStack real-device cloud was completed 1 day ahead of schedule.', owner: 'QA Team', impact: 'high' },
        { id: 'rm-2', category: 'went_well', text: 'Biometric security checklist was pre-approved by InfoSec with zero revisions.', owner: 'Julian R.', impact: 'high' },
        { id: 'rm-3', category: 'to_improve', text: 'Simulator builds had different keychain behavior than real hardware; recommend earlier device testing next sprint.', owner: 'Mobile Devs', impact: 'medium' },
        { id: 'rm-4', category: 'action_item', text: 'Publish v4.1 build to Apple TestFlight and Google Play Internal track by Friday 15:00.', owner: 'Sophie D.', impact: 'high' }
      ]
    }
  },
  {
    name: 'Blank Campaign (Start from Scratch)',
    description: 'Empty template ready for your team custom table input.',
    data: {
      metadata: {
        sprintName: 'Sprint Test Campaign',
        targetRelease: 'v1.0.0',
        campaignDate: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
        testManager: '',
        devLead: '',
        productOwner: '',
        verdict: 'UNDER_EVALUATION',
        targetPassRate: 90,
        summaryNotes: ''
      },
      testCases: [],
      anomalies: [],
      retroItems: []
    }
  }
];
