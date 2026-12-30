package com.zint.reminder.presentation.common

import com.zint.reminder.domain.model.ReminderItem
import java.util.Locale

object TimeFormatter {
    fun formatClockTime(hourOfDay: Int, minuteOfHour: Int): String {
        return String.format(Locale.US, "%02d:%02d", hourOfDay, minuteOfHour)
    }

    fun formatReminderMeta(reminder: ReminderItem): String {
        val parts: MutableList<String> = mutableListOf(reminder.soundOption.label)
        parts.add(if (reminder.hasSoundEnabled) "Sound on" else "Muted")
        parts.add(if (reminder.hasVibrationEnabled) "Vibrate" else "No vibrate")
        return parts.joinToString(" · ")
    }
}
