package com.zint.reminder.presentation.alarm

import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.View
import android.view.WindowManager
import androidx.appcompat.app.AppCompatActivity
import com.zint.reminder.R
import com.zint.reminder.data.alarm.AlarmService
import com.zint.reminder.data.alarm.AndroidAlarmScheduler
import com.zint.reminder.databinding.ActivityFullScreenAlarmBinding
import com.zint.reminder.domain.model.AlarmSoundOption
import com.zint.reminder.domain.model.ReminderItem
import com.zint.reminder.presentation.common.TimeFormatter
import java.util.Calendar

class FullScreenAlarmActivity : AppCompatActivity() {
    private lateinit var binding: ActivityFullScreenAlarmBinding
    private var pulseScaleX: ObjectAnimator? = null
    private var pulseScaleY: ObjectAnimator? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        configureLockScreenFlags()
        binding = ActivityFullScreenAlarmBinding.inflate(layoutInflater)
        setContentView(binding.root)
        renderAlarmDetails()
        startRingAnimation()
        setupActionButtons()
    }

    override fun onDestroy() {
        pulseScaleX?.cancel()
        pulseScaleY?.cancel()
        super.onDestroy()
    }

    private fun configureLockScreenFlags() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                    WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            )
        }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        val keyguardManager: KeyguardManager =
            getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            keyguardManager.requestDismissKeyguard(this, null)
        }
    }

    private fun renderAlarmDetails() {
        val now: Calendar = Calendar.getInstance()
        binding.textClock.text = TimeFormatter.formatClockTime(
            now.get(Calendar.HOUR_OF_DAY),
            now.get(Calendar.MINUTE)
        )
        val title: String = intent.getStringExtra(AlarmService.EXTRA_REMINDER_TITLE)
            ?: getString(R.string.alarm_notification_title)
        val note: String = intent.getStringExtra(AlarmService.EXTRA_REMINDER_NOTE).orEmpty()
        val hasSound: Boolean = intent.getBooleanExtra(AlarmService.EXTRA_SOUND_ENABLED, true)
        val hasVibration: Boolean = intent.getBooleanExtra(AlarmService.EXTRA_VIBRATION_ENABLED, true)
        binding.textReminderTitle.text = title
        binding.textReminderNote.text = note
        binding.textReminderNote.visibility = if (note.isBlank()) View.GONE else View.VISIBLE
        val soundLabel: String = getString(
            if (hasSound) R.string.alarm_sound_on else R.string.alarm_sound_off
        )
        val vibrateLabel: String = getString(
            if (hasVibration) R.string.alarm_vibrate_on else R.string.alarm_vibrate_off
        )
        binding.textFeedbackStatus.text = "$soundLabel · $vibrateLabel"
    }

    private fun startRingAnimation() {
        pulseScaleX = buildPulseAnimator(View.SCALE_X)
        pulseScaleY = buildPulseAnimator(View.SCALE_Y)
        pulseScaleX?.start()
        pulseScaleY?.start()
    }

    private fun buildPulseAnimator(property: android.util.Property<View, Float>): ObjectAnimator {
        return ObjectAnimator.ofFloat(binding.viewPulseRing, property, PULSE_MIN, PULSE_MAX).apply {
            duration = PULSE_DURATION_MILLIS
            repeatCount = ValueAnimator.INFINITE
            repeatMode = ValueAnimator.REVERSE
        }
    }

    private fun setupActionButtons() {
        binding.buttonDismiss.setOnClickListener {
            AlarmService.sendStopIntent(this)
            finish()
        }
        binding.buttonSnooze.setOnClickListener {
            executeSnooze()
            AlarmService.sendStopIntent(this)
            finish()
        }
    }

    private fun executeSnooze() {
        val now: Calendar = Calendar.getInstance()
        val reminderId: String = intent.getStringExtra(AlarmService.EXTRA_REMINDER_ID)
            ?: SNOOZE_FALLBACK_ID
        val reminder: ReminderItem = ReminderItem(
            id = reminderId,
            title = intent.getStringExtra(AlarmService.EXTRA_REMINDER_TITLE)
                ?: getString(R.string.alarm_notification_title),
            note = intent.getStringExtra(AlarmService.EXTRA_REMINDER_NOTE).orEmpty(),
            hourOfDay = now.get(Calendar.HOUR_OF_DAY),
            minuteOfHour = now.get(Calendar.MINUTE),
            isEnabled = true,
            hasSoundEnabled = intent.getBooleanExtra(AlarmService.EXTRA_SOUND_ENABLED, true),
            hasVibrationEnabled = intent.getBooleanExtra(AlarmService.EXTRA_VIBRATION_ENABLED, true),
            soundOption = AlarmSoundOption.findByKey(
                intent.getStringExtra(AlarmService.EXTRA_SOUND_OPTION)
            )
        )
        AndroidAlarmScheduler(this).scheduleSnoozeAlarm(
            reminder = reminder,
            delayMillis = AndroidAlarmScheduler.SNOOZE_DURATION_MILLIS
        )
    }

    companion object {
        private const val PULSE_MIN: Float = 0.92f
        private const val PULSE_MAX: Float = 1.12f
        private const val PULSE_DURATION_MILLIS: Long = 900L
        private const val SNOOZE_FALLBACK_ID: String = "snoozed_alarm"

        fun createIntent(
            context: Context,
            reminderId: String,
            title: String,
            note: String,
            hasSoundEnabled: Boolean,
            hasVibrationEnabled: Boolean,
            soundOption: AlarmSoundOption,
            isTest: Boolean
        ): Intent {
            return Intent(context, FullScreenAlarmActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                    Intent.FLAG_ACTIVITY_CLEAR_TOP or
                    Intent.FLAG_ACTIVITY_SINGLE_TOP
                putExtra(AlarmService.EXTRA_REMINDER_ID, reminderId)
                putExtra(AlarmService.EXTRA_REMINDER_TITLE, title)
                putExtra(AlarmService.EXTRA_REMINDER_NOTE, note)
                putExtra(AlarmService.EXTRA_SOUND_ENABLED, hasSoundEnabled)
                putExtra(AlarmService.EXTRA_VIBRATION_ENABLED, hasVibrationEnabled)
                putExtra(AlarmService.EXTRA_SOUND_OPTION, soundOption.storageKey)
                putExtra(AlarmService.EXTRA_IS_TEST, isTest)
            }
        }
    }
}
