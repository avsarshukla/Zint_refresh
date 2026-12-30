import { useEffect, useState } from 'react';
import {
  AlarmClock,
  Bell,
  FolderGit2,
  Plus,
  Settings,
  Trash2,
} from 'lucide-react';
import {
  INITIAL_REMINDERS,
  formatClockTime,
  formatReminderMeta,
  type AppTab,
  type ReminderItem,
} from './types/alarm';
import { FullScreenAlarmOverlay } from './components/full_screen_alarm_overlay';
import { ReminderFormModal } from './components/reminder_form_modal';

const STORAGE_KEY = 'zint.reminders.v1';

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof AlarmClock }[] = [
  { id: 'alarms', label: 'Alarms', icon: AlarmClock },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'project', label: 'Kotlin project', icon: FolderGit2 },
];

const KOTLIN_FILES: { path: string; role: string }[] = [
  { path: 'android-app/app/src/main/AndroidManifest.xml', role: 'Full-screen intent, exact alarm, wake lock, boot permissions' },
  { path: 'android-app/.../domain/model/reminder_item.kt', role: 'Immutable ReminderItem data class with validation' },
  { path: 'android-app/.../data/local/reminder_repository_impl.kt', role: 'Clean Architecture repository with StateFlow' },
  { path: 'android-app/.../data/alarm/android_alarm_scheduler.kt', role: 'AlarmManager.setAlarmClock Doze-bypass scheduler' },
  { path: 'android-app/.../data/alarm/alarm_media_controller.kt', role: 'USAGE_ALARM looping audio and waveform vibration' },
  { path: 'android-app/.../data/alarm/alarm_service.kt', role: 'Foreground service with full-screen intent notification' },
  { path: 'android-app/.../data/alarm/boot_receiver.kt', role: 'Reschedules enabled alarms after phone reboot' },
  { path: 'android-app/.../presentation/home/home_view_model.kt', role: 'MVI state/events ViewModel with test alarm trigger' },
  { path: 'android-app/.../presentation/alarm/full_screen_alarm_activity.kt', role: 'Lock-screen wake overlay with snooze and dismiss' },
  { path: 'android-app/app/src/test/.../reminder_view_models_test.kt', role: 'JUnit unit tests run in CI before APK packaging' },
  { path: '.github/workflows/build-android-apk.yml', role: 'Pure Gradle APK build and automatic GitHub Releases' },
];

function loadReminders(): ReminderItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_REMINDERS;
    const parsed = JSON.parse(raw) as ReminderItem[];
    return Array.isArray(parsed) ? parsed : INITIAL_REMINDERS;
  } catch {
    return INITIAL_REMINDERS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('alarms');
  const [reminders, setReminders] = useState<ReminderItem[]>(loadReminders);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [ringingReminder, setRingingReminder] = useState<ReminderItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [permissionFlags, setPermissionFlags] = useState({
    notifications: true,
    exactAlarm: true,
    fullScreenIntent: true,
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
    } catch {
      // ignore quota failures
    }
  }, [reminders]);

  const sortedReminders = [...reminders].sort(
    (a, b) => a.hourOfDay * 60 + a.minuteOfHour - (b.hourOfDay * 60 + b.minuteOfHour)
  );
  const armedCount = reminders.filter((item) => item.isEnabled).length;

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2400);
  };

  const handleSaveReminder = (next: ReminderItem) => {
    setReminders((prev) => [...prev, next]);
    setShowCreateModal(false);
    notify(`Alarm set for ${formatClockTime(next.hourOfDay, next.minuteOfHour)}`);
  };

  const handleToggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isEnabled: !item.isEnabled } : item))
    );
  };

  const handleDeleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((item) => item.id !== id));
    notify('Alarm deleted');
  };

  const handleTriggerTestAlarm = (sample?: ReminderItem) => {
    const now = new Date();
    setRingingReminder(
      sample ?? {
        id: 'test-alarm',
        title: 'Full-screen alarm test',
        note: 'Sound, vibration, and lock-screen wake preview',
        hourOfDay: now.getHours(),
        minuteOfHour: now.getMinutes(),
        isEnabled: true,
        hasSoundEnabled: true,
        hasVibrationEnabled: true,
        soundOption: 'system_alarm',
      }
    );
  };

  const handleSnooze = () => {
    setRingingReminder(null);
    notify('Snoozed for 5 minutes');
  };

  return (
    <div className="min-h-screen bg-[#0e1014] text-[#f2f4f7]">
      <div className="mx-auto flex min-h-screen max-w-[1440px]">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-[#262b35] bg-[#15181e] p-4 md:flex">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <img src="/icon.svg" alt="Zint pegboard logo" className="h-7 w-7 rounded-lg" />
            <span className="text-base font-medium tracking-tight text-[#f2f4f7]">Zint</span>
          </div>

          <nav aria-label="Primary navigation" className="mt-6 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#1c2028] text-[#f2f4f7]'
                      : 'text-[#a6aebc] hover:bg-[#1c2028]/60 hover:text-[#f2f4f7]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#e5a00d]' : 'text-[#6f7785]'}`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-[#262b35] px-2 pt-4 text-xs text-[#6f7785]">
            <p className="font-mono text-[#a6aebc]">com.zint.reminder</p>
            <p className="mt-1">Kotlin · XML · Gradle APK</p>
          </div>
        </aside>

        <main className="flex-1 px-4 py-6 pb-24 sm:px-8 md:py-8 md:pb-8">
          <div className="mx-auto max-w-4xl">
            {activeTab === 'alarms' && (
              <div className="space-y-6">
                <header className="flex flex-col justify-between gap-4 border-b border-[#262b35] pb-6 sm:flex-row sm:items-end">
                  <div>
                    <h1 className="text-2xl font-medium tracking-tight text-[#f2f4f7]">Alarms</h1>
                    <p className="mt-1 text-sm text-[#a6aebc]">
                      Full-screen Android reminders with looping sound and vibration
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleTriggerTestAlarm()}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#262b35] bg-[#15181e] px-4 text-sm font-medium text-[#f2f4f7] transition-colors hover:bg-[#1c2028] whitespace-nowrap shrink-0"
                    >
                      <Bell className="h-4 w-4 text-[#e5a00d]" strokeWidth={1.5} aria-hidden="true" />
                      Test full-screen alarm
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(true)}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#e5a00d] px-4 text-sm font-medium text-[#0e1014] transition-colors hover:bg-[#f0ae22] whitespace-nowrap shrink-0"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                      New alarm
                    </button>
                  </div>
                </header>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#262b35] bg-[#15181e] p-5">
                    <p className="text-xs text-[#6f7785]">Armed alarms</p>
                    <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#f2f4f7]">
                      {armedCount}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#262b35] bg-[#15181e] p-5">
                    <p className="text-xs text-[#6f7785]">Total scheduled</p>
                    <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#f2f4f7]">
                      {reminders.length}
                    </p>
                  </div>
                  <div className="col-span-2 rounded-xl border border-[#262b35] bg-[#15181e] p-5 sm:col-span-1">
                    <p className="text-xs text-[#6f7785]">Android target</p>
                    <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#f2f4f7]">
                      API 35
                    </p>
                  </div>
                </div>

                {sortedReminders.length === 0 ? (
                  <div className="flex flex-col items-center rounded-xl border border-[#262b35] bg-[#15181e] px-6 py-16 text-center">
                    <AlarmClock className="h-8 w-8 text-[#6f7785]" strokeWidth={1.5} aria-hidden="true" />
                    <h2 className="mt-3 text-base font-medium text-[#f2f4f7]">No alarms scheduled</h2>
                    <p className="mt-1 max-w-sm text-sm text-[#a6aebc]">
                      Add a reminder to wake the screen with sound and vibration when it is due
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#262b35] overflow-hidden rounded-xl border border-[#262b35] bg-[#15181e]">
                    {sortedReminders.map((reminder) => (
                      <div
                        key={reminder.id}
                        className="flex flex-col gap-3 p-5 transition-colors hover:bg-[#1c2028]/50 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 rounded-full ${
                                reminder.isEnabled ? 'bg-[#e5a00d]' : 'bg-[#262b35]'
                              }`}
                            />
                            <span
                              className={`font-mono text-2xl font-medium tabular-nums ${
                                reminder.isEnabled ? 'text-[#f2f4f7]' : 'text-[#6f7785]'
                              }`}
                            >
                              {formatClockTime(reminder.hourOfDay, reminder.minuteOfHour)}
                            </span>
                          </div>
                          <p className="mt-1.5 truncate text-sm font-medium text-[#f2f4f7]">
                            {reminder.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6f7785]">
                            {formatReminderMeta(reminder)}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleTriggerTestAlarm(reminder)}
                            className="rounded-lg border border-[#262b35] px-3 py-1.5 text-xs text-[#a6aebc] transition-colors hover:bg-[#1c2028] hover:text-[#f2f4f7] whitespace-nowrap shrink-0"
                          >
                            Preview alarm
                          </button>
                          <label className="relative inline-flex cursor-pointer items-center">
                            <input
                              type="checkbox"
                              checked={reminder.isEnabled}
                              onChange={() => handleToggleReminder(reminder.id)}
                              aria-label={`Toggle ${reminder.title}`}
                              className="peer sr-only"
                            />
                            <div className="h-6 w-11 rounded-full bg-[#262b35] transition-colors peer-checked:bg-[#e5a00d] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-[#f2f4f7] after:transition-transform peer-checked:after:translate-x-5" />
                          </label>
                          <button
                            type="button"
                            onClick={() => handleDeleteReminder(reminder.id)}
                            aria-label={`Delete ${reminder.title}`}
                            className="rounded-lg p-2 text-[#6f7785] transition-colors hover:bg-[#1c2028] hover:text-[#d9534f]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <header className="border-b border-[#262b35] pb-6">
                  <h1 className="text-2xl font-medium tracking-tight text-[#f2f4f7]">Settings</h1>
                  <p className="mt-1 text-sm text-[#a6aebc]">
                    Permissions required by the native Android app for lock-screen alarms
                  </p>
                </header>

                <div className="divide-y divide-[#262b35] rounded-xl border border-[#262b35] bg-[#15181e]">
                  {[
                    {
                      key: 'notifications' as const,
                      title: 'Notifications',
                      detail: 'Required on Android 13+ to post high-priority alarm alerts',
                    },
                    {
                      key: 'exactAlarm' as const,
                      title: 'Exact alarm timing',
                      detail: 'Uses AlarmManager.setAlarmClock to wake devices out of Doze mode',
                    },
                    {
                      key: 'fullScreenIntent' as const,
                      title: 'Full-screen lock alert',
                      detail: 'Displays FullScreenAlarmActivity directly over the locked screen',
                    },
                  ].map((item) => {
                    const isGranted = permissionFlags[item.key];
                    return (
                      <div key={item.key} className="flex items-center justify-between gap-4 p-5">
                        <div>
                          <p className="text-sm font-medium text-[#f2f4f7]">{item.title}</p>
                          <p className="mt-1 text-xs text-[#6f7785]">{item.detail}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setPermissionFlags((prev) => ({
                              ...prev,
                              [item.key]: !prev[item.key],
                            }))
                          }
                          className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            isGranted
                              ? 'border-[#4ea87e]/40 text-[#4ea87e]'
                              : 'border-[#e5a00d]/50 text-[#e5a00d]'
                          }`}
                        >
                          {isGranted ? 'Allowed' : 'Required'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'project' && (
              <div className="space-y-6">
                <header className="border-b border-[#262b35] pb-6">
                  <h1 className="text-2xl font-medium tracking-tight text-[#f2f4f7]">
                    Kotlin project
                  </h1>
                  <p className="mt-1 text-sm text-[#a6aebc]">
                    Pure Kotlin Android project compiled with Gradle 8.11.1 in GitHub Actions
                  </p>
                </header>

                <div className="divide-y divide-[#262b35] overflow-hidden rounded-xl border border-[#262b35] bg-[#15181e]">
                  {KOTLIN_FILES.map((file) => (
                    <div
                      key={file.path}
                      className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                    >
                      <code className="font-mono text-xs text-[#f2f4f7]">{file.path}</code>
                      <span className="text-xs text-[#6f7785] sm:text-right">{file.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[#262b35] bg-[#15181e] md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 text-xs ${
                isActive ? 'text-[#e5a00d]' : 'text-[#6f7785]'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {showCreateModal && (
        <ReminderFormModal
          onSave={handleSaveReminder}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {ringingReminder && (
        <FullScreenAlarmOverlay
          reminder={ringingReminder}
          onSnooze={handleSnooze}
          onDismiss={() => setRingingReminder(null)}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-20 z-40 rounded-lg border border-[#262b35] bg-[#1c2028] px-4 py-2.5 text-xs font-medium text-[#f2f4f7] md:bottom-4"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
