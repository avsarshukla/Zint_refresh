package com.zint.reminder.data.alarm

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import com.zint.reminder.MainActivity
import com.zint.reminder.domain.model.ReminderItem
import com.zint.reminder.domain.repository.AlarmScheduler
import java.util.Calendar

class AndroidAlarmScheduler(private val context: Context) : AlarmScheduler {
    private val alarmManager: AlarmManager =
        context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

    override fun scheduleReminderAlarm(reminder: ReminderItem): Long {
        val triggerAtMillis: Long = calculateNextTriggerMillis(reminder.hourOfDay, reminder.minuteOfHour)
        scheduleExactAt(reminder, triggerAtMillis, isTestAlarm = false)
        return triggerAtMillis
    }

    override fun scheduleSnoozeAlarm(reminder: ReminderItem, delayMillis: Long): Long {
        val triggerAtMillis: Long = System.currentTimeMillis() + delayMillis
        scheduleExactAt(reminder, triggerAtMillis, isTestAlarm = false)
        return triggerAtMillis
    }

    override fun scheduleTestAlarm(reminder: ReminderItem, delayMillis: Long): Long {
        val triggerAtMillis: Long = System.currentTimeMillis() + delayMillis
        scheduleExactAt(reminder, triggerAtMillis, isTestAlarm = true)
        return triggerAtMillis
    }

    override fun cancelReminderAlarm(reminder: ReminderItem) {
        val pendingIntent: PendingIntent = buildAlarmPendingIntent(reminder, isTestAlarm = false)
        alarmManager.cancel(pendingIntent)
        pendingIntent.cancel()
    }

    override fun canScheduleExactAlarms(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true
        return alarmManager.canScheduleExactAlarms()
    }

    private fun scheduleExactAt(reminder: ReminderItem, triggerAtMillis: Long, isTestAlarm: Boolean) {
        val alarmPendingIntent: PendingIntent = buildAlarmPendingIntent(reminder, isTestAlarm)
        if (canScheduleExactAlarms()) {
            val showIntent: PendingIntent = PendingIntent.getActivity(
                context,
                reminder.getRequestCode(),
                Intent(context, MainActivity::class.java),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            val clockInfo: AlarmManager.AlarmClockInfo =
                AlarmManager.AlarmClockInfo(triggerAtMillis, showIntent)
            alarmManager.setAlarmClock(clockInfo, alarmPendingIntent)
            return
        }
        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, alarmPendingIntent)
    }

    private fun buildAlarmPendingIntent(reminder: ReminderItem, isTestAlarm: Boolean): PendingIntent {
        val intent: Intent = Intent(context, AlarmReceiver::class.java).apply {
            action = AlarmService.ACTION_TRIGGER_ALARM
            putExtra(AlarmService.EXTRA_REMINDER_ID, reminder.id)
            putExtra(AlarmService.EXTRA_REMINDER_TITLE, reminder.title)
            putExtra(AlarmService.EXTRA_REMINDER_NOTE, reminder.note)
            putExtra(AlarmService.EXTRA_SOUND_ENABLED, reminder.hasSoundEnabled)
            putExtra(AlarmService.EXTRA_VIBRATION_ENABLED, reminder.hasVibrationEnabled)
            putExtra(AlarmService.EXTRA_SOUND_OPTION, reminder.soundOption.storageKey)
            putExtra(AlarmService.EXTRA_IS_TEST, isTestAlarm)
        }
        val requestCode: Int = if (isTestAlarm) TEST_REQUEST_CODE else reminder.getRequestCode()
        return PendingIntent.getBroadcast(
            context,
            requestCode,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    companion object {
        private const val TEST_REQUEST_CODE: Int = 99001
        const val SNOOZE_DURATION_MILLIS: Long = 5L * 60L * 1000L
        const val TEST_DELAY_MILLIS: Long = 3_000L

        fun calculateNextTriggerMillis(
            hourOfDay: Int,
            minuteOfHour: Int,
            nowMillis: Long = System.currentTimeMillis()
        ): Long {
            val calendar: Calendar = Calendar.getInstance().apply {
                timeInMillis = nowMillis
                set(Calendar.HOUR_OF_DAY, hourOfDay)
                set(Calendar.MINUTE, minuteOfHour)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            if (calendar.timeInMillis <= nowMillis) {
                calendar.add(Calendar.DAY_OF_YEAR, 1)
            }
            return calendar.timeInMillis
        }
    }
}
