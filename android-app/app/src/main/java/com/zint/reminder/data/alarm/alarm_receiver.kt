package com.zint.reminder.data.alarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val serviceIntent: Intent = Intent(context, AlarmService::class.java).apply {
            action = AlarmService.ACTION_TRIGGER_ALARM
            putExtras(intent)
        }
        ContextCompat.startForegroundService(context, serviceIntent)
    }
}
