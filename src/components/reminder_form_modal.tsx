import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { SOUND_OPTIONS, type AlarmSoundOption, type ReminderItem } from '../types/alarm';

interface ReminderFormModalProps {
  onSave: (reminder: ReminderItem) => void;
  onClose: () => void;
}

export function ReminderFormModal({ onSave, onClose }: ReminderFormModalProps) {
  const now = new Date();
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [timeValue, setTimeValue] = useState(
    `${String(now.getHours()).padStart(2, '0')}:${String((now.getMinutes() + 1) % 60).padStart(2, '0')}`
  );
  const [soundOption, setSoundOption] = useState<AlarmSoundOption>('system_alarm');
  const [hasSoundEnabled, setHasSoundEnabled] = useState(true);
  const [hasVibrationEnabled, setHasVibrationEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Enter a reminder title');
      return;
    }
    const [hourText, minuteText] = timeValue.split(':');
    const hourOfDay = Math.min(23, Math.max(0, Number(hourText) || 0));
    const minuteOfHour = Math.min(59, Math.max(0, Number(minuteText) || 0));
    onSave({
      id: `rem-${Date.now()}`,
      title: cleanTitle,
      note: note.trim(),
      hourOfDay,
      minuteOfHour,
      isEnabled: true,
      hasSoundEnabled,
      hasVibrationEnabled,
      soundOption,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-alarm-heading"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#262b35] bg-[#15181e] p-6">
        <div className="flex items-center justify-between">
          <h2 id="new-alarm-heading" className="text-lg font-medium text-[#f2f4f7]">
            New alarm
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[#a6aebc] transition-colors hover:bg-[#1c2028] hover:text-[#f2f4f7]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="alarm-title" className="block text-xs text-[#a6aebc]">
              Reminder title
            </label>
            <input
              id="alarm-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError(null);
              }}
              placeholder="Take medication"
              className="mt-1.5 w-full rounded-lg border border-[#262b35] bg-[#0e1014] px-3 py-2 text-sm text-[#f2f4f7] placeholder:text-[#6f7785] focus:border-[#e5a00d] focus:outline-none"
            />
            {error && <p className="mt-1 text-xs text-[#d9534f]">{error}</p>}
          </div>

          <div>
            <label htmlFor="alarm-note" className="block text-xs text-[#a6aebc]">
              Note (optional)
            </label>
            <input
              id="alarm-note"
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Two tablets with water"
              className="mt-1.5 w-full rounded-lg border border-[#262b35] bg-[#0e1014] px-3 py-2 text-sm text-[#f2f4f7] placeholder:text-[#6f7785] focus:border-[#e5a00d] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="alarm-time" className="block text-xs text-[#a6aebc]">
                Alarm time
              </label>
              <input
                id="alarm-time"
                type="time"
                value={timeValue}
                onChange={(event) => setTimeValue(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#262b35] bg-[#0e1014] px-3 py-2 font-mono text-sm tabular-nums text-[#f2f4f7] focus:border-[#e5a00d] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="alarm-sound" className="block text-xs text-[#a6aebc]">
                Alarm sound
              </label>
              <select
                id="alarm-sound"
                value={soundOption}
                onChange={(event) => setSoundOption(event.target.value as AlarmSoundOption)}
                className="mt-1.5 w-full rounded-lg border border-[#262b35] bg-[#0e1014] px-3 py-2 text-sm text-[#f2f4f7] focus:border-[#e5a00d] focus:outline-none"
              >
                {SOUND_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[#262b35] pt-4">
            <label className="flex cursor-pointer items-center justify-between text-sm text-[#f2f4f7]">
              <span>Play alarm sound</span>
              <input
                type="checkbox"
                checked={hasSoundEnabled}
                onChange={(event) => setHasSoundEnabled(event.target.checked)}
                className="h-4 w-4 accent-[#e5a00d]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between text-sm text-[#f2f4f7]">
              <span>Vibrate continuously</span>
              <input
                type="checkbox"
                checked={hasVibrationEnabled}
                onChange={(event) => setHasVibrationEnabled(event.target.checked)}
                className="h-4 w-4 accent-[#e5a00d]"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#262b35] bg-transparent px-4 py-2 text-sm font-medium text-[#a6aebc] transition-colors hover:bg-[#1c2028] hover:text-[#f2f4f7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#e5a00d] px-4 py-2 text-sm font-medium text-[#0e1014] transition-colors hover:bg-[#f0ae22]"
            >
              Save alarm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
