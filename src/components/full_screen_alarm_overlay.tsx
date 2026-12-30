import { useEffect, useState } from 'react';
import { Bell, Volume2, VolumeX, Vibrate } from 'lucide-react';
import type { ReminderItem } from '../types/alarm';
import { formatClockTime, getSoundLabel } from '../types/alarm';
import { startAlarmFeedback, stopAlarmFeedback } from '../lib/alarm_audio';

interface FullScreenAlarmOverlayProps {
  reminder: ReminderItem;
  onSnooze: (reminder: ReminderItem) => void;
  onDismiss: () => void;
}

export function FullScreenAlarmOverlay({
  reminder,
  onSnooze,
  onDismiss,
}: FullScreenAlarmOverlayProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    startAlarmFeedback(
      reminder.hasSoundEnabled,
      reminder.hasVibrationEnabled,
      reminder.soundOption
    );
    const clockTimer = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearInterval(clockTimer);
      stopAlarmFeedback();
    };
  }, [reminder]);

  const handleDismiss = () => {
    stopAlarmFeedback();
    onDismiss();
  };

  const handleSnooze = () => {
    stopAlarmFeedback();
    onSnooze(reminder);
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="alarm-overlay-title"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#0e1014] px-6 py-12 text-[#f2f4f7]"
    >
      <div className="flex flex-col items-center">
        <span className="text-sm font-medium text-[#e5a00d]">Alarm ringing</span>
        <p className="mt-2 font-mono text-6xl font-medium tracking-tight tabular-nums sm:text-7xl">
          {formatClockTime(now.getHours(), now.getMinutes())}
        </p>
      </div>

      <div className="flex flex-col items-center">
        <div className="relative flex h-36 w-36 items-center justify-center">
          <div
            aria-hidden="true"
            className="alarm-ring-pulse absolute inset-0 rounded-full border-2 border-[#e5a00d] bg-[#e5a00d]/15"
          />
          <Bell className="relative h-12 w-12 text-[#e5a00d]" strokeWidth={1.5} aria-hidden="true" />
        </div>

        <h2
          id="alarm-overlay-title"
          className="mt-8 max-w-md text-center text-2xl font-medium text-[#f2f4f7] sm:text-3xl"
        >
          {reminder.title}
        </h2>
        {reminder.note && (
          <p className="mt-2 max-w-md text-center text-sm text-[#a6aebc]">{reminder.note}</p>
        )}

        <div className="mt-5 flex items-center gap-4 text-xs text-[#6f7785]">
          <span className="inline-flex items-center gap-1.5">
            {reminder.hasSoundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#a6aebc]" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#6f7785]" strokeWidth={1.5} aria-hidden="true" />
            )}
            {reminder.hasSoundEnabled ? getSoundLabel(reminder.soundOption) : 'Muted'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Vibrate className="h-4 w-4 text-[#a6aebc]" strokeWidth={1.5} aria-hidden="true" />
            {reminder.hasVibrationEnabled ? 'Vibration on' : 'Vibration off'}
          </span>
        </div>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3">
        <button
          type="button"
          onClick={handleSnooze}
          className="h-12 w-full rounded-[10px] border border-[#262b35] bg-[#15181e] text-sm font-medium text-[#f2f4f7] transition-colors hover:bg-[#1c2028] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5a00d]"
        >
          Snooze 5 min
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          className="h-14 w-full rounded-[10px] bg-[#e5a00d] text-base font-medium text-[#0e1014] transition-colors hover:bg-[#f0ae22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5a00d]"
        >
          Dismiss alarm
        </button>
      </div>
    </div>
  );
}
