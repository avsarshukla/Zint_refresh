package com.zint.reminder.data.alarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.zint.reminder.data.local.ReminderRepositoryImpl
import com.zint.reminder.domain.model.ReminderItem

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val action: String? = intent.action
        if (action != Intent.ACTION_BOOT_COMPLETED && action != Intent.ACTION_MY_PACKAGE_REPLACED) {
            return
        }
        val repository: ReminderRepositoryImpl = ReminderRepositoryImpl.getInstance(context)
        val scheduler: AndroidAlarmScheduler = AndroidAlarmScheduler(context)
        repository.getAllReminders()
            .filter { reminder: ReminderItem -> reminder.isEnabled }
            .forEach { reminder: ReminderItem -> scheduler.scheduleReminderAlarm(reminder) }
    }
}
