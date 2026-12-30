export type AlarmSoundOption = 'system_alarm' | 'ringtone' | 'urgent_chime';

export type AppTab = 'alarms' | 'settings' | 'project';

export interface ReminderItem {
  id: string;
  title: string;
  note: string;
  hourOfDay: number;
  minuteOfHour: number;
  isEnabled: boolean;
  hasSoundEnabled: boolean;
  hasVibrationEnabled: boolean;
  soundOption: AlarmSoundOption;
}

export const SOUND_OPTIONS: { value: AlarmSoundOption; label: string }[] = [
  { value: 'system_alarm', label: 'System alarm' },
  { value: 'ringtone', label: 'Ringtone' },
  { value: 'urgent_chime', label: 'Urgent chime' },
];

export const INITIAL_REMINDERS: ReminderItem[] = [
  {
    id: 'rem-morning-meds',
    title: 'Take morning medication',
    note: 'Two tablets with a full glass of water',
    hourOfDay: 8,
    minuteOfHour: 0,
    isEnabled: true,
    hasSoundEnabled: true,
    hasVibrationEnabled: true,
    soundOption: 'system_alarm',
  },
  {
    id: 'rem-standup',
    title: 'Leave for clinic check-in',
    note: 'Bring printed lab results',
    hourOfDay: 10,
    minuteOfHour: 30,
    isEnabled: true,
    hasSoundEnabled: true,
    hasVibrationEnabled: true,
    soundOption: 'ringtone',
  },
  {
    id: 'rem-evening-lock',
    title: 'Submit nightly report',
    note: 'Before shift handoff',
    hourOfDay: 21,
    minuteOfHour: 15,
    isEnabled: false,
    hasSoundEnabled: true,
    hasVibrationEnabled: false,
    soundOption: 'urgent_chime',
  },
];

export function formatClockTime(hourOfDay: number, minuteOfHour: number): string {
  return `${String(hourOfDay).padStart(2, '0')}:${String(minuteOfHour).padStart(2, '0')}`;
}

export function getSoundLabel(option: AlarmSoundOption): string {
  return SOUND_OPTIONS.find((item) => item.value === option)?.label ?? 'System alarm';
}

export function formatReminderMeta(reminder: ReminderItem): string {
  return [
    getSoundLabel(reminder.soundOption),
    reminder.hasSoundEnabled ? 'Sound on' : 'Muted',
    reminder.hasVibrationEnabled ? 'Vibrate' : 'No vibrate',
  ].join(' · ');
}
