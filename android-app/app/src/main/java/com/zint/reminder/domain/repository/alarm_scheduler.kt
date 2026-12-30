package com.zint.reminder.domain.repository

import com.zint.reminder.domain.model.ReminderItem

interface AlarmScheduler {
    fun scheduleReminderAlarm(reminder: ReminderItem): Long
    fun scheduleSnoozeAlarm(reminder: ReminderItem, delayMillis: Long): Long
    fun scheduleTestAlarm(reminder: ReminderItem, delayMillis: Long): Long
    fun cancelReminderAlarm(reminder: ReminderItem)
    fun canScheduleExactAlarms(): Boolean
}
