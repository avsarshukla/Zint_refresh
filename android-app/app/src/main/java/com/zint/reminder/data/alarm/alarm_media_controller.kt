package com.zint.reminder.data.alarm

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import com.zint.reminder.domain.model.AlarmSoundOption

class AlarmMediaController(private val context: Context) {
    private var mediaPlayer: MediaPlayer? = null
    private var vibrator: Vibrator? = null

    fun startAlarmFeedback(
        hasSoundEnabled: Boolean,
        hasVibrationEnabled: Boolean,
        soundOption: AlarmSoundOption
    ) {
        stopAlarmFeedback()
        if (hasSoundEnabled) {
            startAlarmAudio(soundOption)
        }
        if (hasVibrationEnabled) {
            startVibrationLoop()
        }
    }

    fun stopAlarmFeedback() {
        try {
            mediaPlayer?.stop()
        } catch (err: IllegalStateException) {
            // Player was already stopped or uninitialized
        }
        mediaPlayer?.release()
        mediaPlayer = null
        vibrator?.cancel()
        vibrator = null
    }

    private fun startAlarmAudio(soundOption: AlarmSoundOption) {
        val alarmUri: Uri = resolveSoundUri(soundOption) ?: return
        val audioAttributes: AudioAttributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        val player: MediaPlayer = MediaPlayer()
        try {
            player.setDataSource(context, alarmUri)
            player.setAudioAttributes(audioAttributes)
            player.isLooping = true
            player.prepare()
            player.start()
            mediaPlayer = player
        } catch (err: Exception) {
            player.release()
            startFallbackAlarmAudio(audioAttributes)
        }
    }

    private fun startFallbackAlarmAudio(audioAttributes: AudioAttributes) {
        val fallbackUri: Uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
            ?: return
        val player: MediaPlayer = MediaPlayer()
        try {
            player.setDataSource(context, fallbackUri)
            player.setAudioAttributes(audioAttributes)
            player.isLooping = true
            player.prepare()
            player.start()
            mediaPlayer = player
        } catch (err: Exception) {
            player.release()
        }
    }

    private fun resolveSoundUri(soundOption: AlarmSoundOption): Uri? {
        val primaryType: Int = when (soundOption) {
            AlarmSoundOption.SYSTEM_ALARM -> RingtoneManager.TYPE_ALARM
            AlarmSoundOption.RINGTONE -> RingtoneManager.TYPE_RINGTONE
            AlarmSoundOption.URGENT_CHIME -> RingtoneManager.TYPE_NOTIFICATION
        }
        return RingtoneManager.getDefaultUri(primaryType)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
    }

    private fun startVibrationLoop() {
        val resolvedVibrator: Vibrator = resolveVibrator()
        if (!resolvedVibrator.hasVibrator()) return
        val pattern: LongArray = longArrayOf(0L, 650L, 350L, 650L, 500L)
        val amplitudes: IntArray = intArrayOf(0, 255, 0, 255, 0)
        val effect: VibrationEffect = VibrationEffect.createWaveform(pattern, amplitudes, REPEAT_INDEX)
        val attributes: AudioAttributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .build()
        resolvedVibrator.vibrate(effect, attributes)
        vibrator = resolvedVibrator
    }

    private fun resolveVibrator(): Vibrator {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val manager: VibratorManager =
                context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
            return manager.defaultVibrator
        }
        @Suppress("DEPRECATION")
        return context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
    }

    companion object {
        private const val REPEAT_INDEX: Int = 0
    }
}
