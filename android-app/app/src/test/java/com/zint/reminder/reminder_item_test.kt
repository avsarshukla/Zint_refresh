package com.zint.reminder

import com.zint.reminder.data.alarm.AndroidAlarmScheduler
import com.zint.reminder.domain.model.AlarmSoundOption
import com.zint.reminder.domain.model.ReminderItem
import com.zint.reminder.presentation.common.TimeFormatter
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.util.Calendar

class ReminderItemTest {
    @Test
    fun formatClockTime_padsSingleDigits() {
        val inputHour: Int = 7
        val inputMinute: Int = 5
        val expectedTime: String = "07:05"
        val actualTime: String = TimeFormatter.formatClockTime(inputHour, inputMinute)
        assertEquals(expectedTime, actualTime)
    }

    @Test
    fun formatReminderMeta_includesSoundAndVibration() {
        val inputReminder: ReminderItem = ReminderItem(
            id = "rem-1",
            title = "Take medication",
            hourOfDay = 8,
            minuteOfHour = 30,
            hasSoundEnabled = true,
            hasVibrationEnabled = true,
            soundOption = AlarmSoundOption.SYSTEM_ALARM
        )
        val expectedMeta: String = "System alarm · Sound on · Vibrate"
        val actualMeta: String = TimeFormatter.formatReminderMeta(inputReminder)
        assertEquals(expectedMeta, actualMeta)
    }

    @Test(expected = IllegalArgumentException::class)
    fun createReminder_rejectsInvalidHour() {
        ReminderItem(id = "bad", title = "Invalid", hourOfDay = 24, minuteOfHour = 0)
    }

    @Test
    fun getRequestCode_returnsNonNegativeValue() {
        val inputReminder: ReminderItem = ReminderItem(
            id = "request-code-test",
            title = "Check lock screen",
            hourOfDay = 9,
            minuteOfHour = 0
        )
        val actualCode: Int = inputReminder.getRequestCode()
        assertTrue(actualCode >= 0)
    }

    @Test
    fun calculateNextTriggerMillis_schedulesNextDayWhenTimePassed() {
        val baseCalendar: Calendar = Calendar.getInstance().apply {
            set(2026, Calendar.DECEMBER, 30, 14, 0, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val expectedDay: Int = 31
        val actualTriggerMillis: Long = AndroidAlarmScheduler.calculateNextTriggerMillis(
            hourOfDay = 9,
            minuteOfHour = 30,
            nowMillis = baseCalendar.timeInMillis
        )
        val actualCalendar: Calendar = Calendar.getInstance().apply {
            timeInMillis = actualTriggerMillis
        }
        assertEquals(expectedDay, actualCalendar.get(Calendar.DAY_OF_MONTH))
    }
}
