import type { AlarmSoundOption } from '../types/alarm';

let audioContext: AudioContext | null = null;
let toneTimer: number | null = null;
let vibrationTimer: number | null = null;

function playBeepBurst(option: AlarmSoundOption): void {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.connect(gain);
  gain.connect(audioContext.destination);

  if (option === 'system_alarm') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(740, now + 0.16);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.start(now);
    osc.stop(now + 0.44);
    return;
  }

  if (option === 'ringtone') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(659, now);
    osc.frequency.setValueAtTime(784, now + 0.14);
    osc.frequency.setValueAtTime(988, now + 0.28);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.start(now);
    osc.stop(now + 0.56);
    return;
  }

  osc.type = 'sine';
  osc.frequency.setValueAtTime(1046, now);
  osc.frequency.setValueAtTime(1318, now + 0.12);
  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
  osc.start(now);
  osc.stop(now + 0.5);
}

export function startAlarmFeedback(
  hasSoundEnabled: boolean,
  hasVibrationEnabled: boolean,
  option: AlarmSoundOption
): void {
  stopAlarmFeedback();

  if (hasSoundEnabled && typeof window !== 'undefined') {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioContext = new AudioCtx();
      playBeepBurst(option);
      toneTimer = window.setInterval(() => playBeepBurst(option), 1100);
    }
  }

  if (hasVibrationEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate([500, 300, 500]);
    vibrationTimer = window.setInterval(() => {
      navigator.vibrate([500, 300, 500]);
    }, 1600);
  }
}

export function stopAlarmFeedback(): void {
  if (toneTimer !== null) {
    window.clearInterval(toneTimer);
    toneTimer = null;
  }
  if (vibrationTimer !== null) {
    window.clearInterval(vibrationTimer);
    vibrationTimer = null;
  }
  if (audioContext) {
    audioContext.close().catch(() => {});
    audioContext = null;
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(0);
  }
}
