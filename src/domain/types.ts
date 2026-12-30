export type AlarmTone = 'siren' | 'mechanical' | 'pulse' | 'beacon';

export type VibrationPattern = 'continuous' | 'pulse' | 'heartbeat' | 'sos';

export type DismissMode = 'slide' | 'hold' | 'math';

export type RepeatDay = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sun ... 6 = Sat

export interface AlarmReminder {
  id: string;
  title: string;
  note: string;
  hour: number;
  minute: number;
  repeatDays: RepeatDay[];
  isEnabled: boolean;
  tone: AlarmTone;
  vibration: VibrationPattern;
  dismissMode: DismissMode;
  snoozeMinutes: number;
  volumePercent: number;
  isEscalatingVolume: boolean;
  scheduledOverrideMs: number | null;
  snoozedUntilMs: number | null;
  lastTriggeredMs: number | null;
}

export interface AlarmDraft {
  title: string;
  note: string;
  hour: number;
  minute: number;
  repeatDays: RepeatDay[];
  tone: AlarmTone;
  vibration: VibrationPattern;
  dismissMode: DismissMode;
  snoozeMinutes: number;
  volumePercent: number;
  isEscalatingVolume: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface MathChallenge {
  leftOperand: number;
  rightOperand: number;
  expectedAnswer: number;
}

export interface AlarmScreenState {
  reminders: AlarmReminder[];
  selectedReminderId: string | null;
  activeRingingId: string | null;
  ringStartedAtMs: number | null;
  ringAttemptCount: number;
  filter: 'all' | 'armed' | 'paused';
  lastActionNotice: string | null;
}

export type AlarmScreenEvent =
  | { type: 'LOAD_REMINDERS'; reminders: AlarmReminder[] }
  | { type: 'SELECT_REMINDER'; reminderId: string | null }
  | { type: 'SET_FILTER'; filter: 'all' | 'armed' | 'paused' }
  | { type: 'ADD_REMINDER'; reminder: AlarmReminder }
  | { type: 'UPDATE_REMINDER'; reminder: AlarmReminder }
  | { type: 'DELETE_REMINDER'; reminderId: string }
  | { type: 'TOGGLE_REMINDER'; reminderId: string }
  | { type: 'SCHEDULE_QUICK_TEST'; reminderId: string; triggerAtMs: number }
  | { type: 'TRIGGER_ALARM'; reminderId: string; triggeredAtMs: number }
  | { type: 'SNOOZE_ACTIVE_ALARM'; nowMs: number }
  | { type: 'DISMISS_ACTIVE_ALARM'; nowMs: number }
  | { type: 'CLEAR_NOTICE' };

export interface VerificationResult {
  id: string;
  suite: 'unit' | 'acceptance';
  name: string;
  convention: 'Arrange-Act-Assert' | 'Given-When-Then';
  didPass: boolean;
  durationMs: number;
  detail: string;
}

export const TONE_OPTIONS: ReadonlyArray<{ id: AlarmTone; label: string; description: string }> = [
  { id: 'siren', label: 'Alternating siren', description: 'Sweeping dual-frequency alert built to cut through sleep' },
  { id: 'mechanical', label: 'Twin bell', description: 'Sharp repeating strike modeled on bedside brass bells' },
  { id: 'pulse', label: 'Rapid pulse', description: 'High-contrast square cadence with brief silent gaps' },
  { id: 'beacon', label: 'Escalating beacon', description: 'Three-note rising chord that tightens each cycle' },
];

export const VIBRATION_OPTIONS: ReadonlyArray<{
  id: VibrationPattern;
  label: string;
  timingsMs: number[];
  description: string;
}> = [
  { id: 'continuous', label: 'Continuous', timingsMs: [800, 160], description: 'Long sustained drive with brief recovery' },
  { id: 'pulse', label: 'Pulse', timingsMs: [280, 180, 280, 180, 280, 420], description: 'Even three-beat bursts repeated' },
  { id: 'heartbeat', label: 'Double beat', timingsMs: [180, 120, 320, 620], description: 'Quick lead thump followed by heavy strike' },
  { id: 'sos', label: 'Urgent SOS', timingsMs: [140, 100, 140, 100, 140, 220, 360, 120, 360, 120, 360, 220, 140, 100, 140, 100, 140, 600], description: 'Morse cadence reserved for critical alerts' },
];

export const DISMISS_OPTIONS: ReadonlyArray<{ id: DismissMode; label: string; description: string }> = [
  { id: 'slide', label: 'Slide to dismiss', description: 'Drag lever across full width to silence' },
  { id: 'hold', label: 'Hold 2 seconds', description: 'Maintain firm press until the bar fills' },
  { id: 'math', label: 'Solve sum', description: 'Complete a short addition check before stopping' },
];

export const DAY_LABELS: ReadonlyArray<string> = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MIN_VOLUME_PERCENT = 10;
export const MAX_VOLUME_PERCENT = 100;
export const MIN_SNOOZE_MINUTES = 1;
export const MAX_SNOOZE_MINUTES = 30;
export const HOLD_DISMISS_DURATION_MS = 2000;
export const MS_PER_MINUTE = 60_000;
export const MS_PER_SECOND = 1_000;
