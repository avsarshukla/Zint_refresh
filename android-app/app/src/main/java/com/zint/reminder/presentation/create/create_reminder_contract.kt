package com.zint.reminder.presentation.create

import com.zint.reminder.domain.model.AlarmSoundOption

data class CreateReminderUiState(
    val titleError: String? = null,
    val isSaved: Boolean = false
)

sealed interface CreateReminderEvent {
    data class SaveReminder(
        val title: String,
        val note: String,
        val hourOfDay: Int,
        val minuteOfHour: Int,
        val hasSoundEnabled: Boolean,
        val hasVibrationEnabled: Boolean,
        val soundOption: AlarmSoundOption
    ) : CreateReminderEvent

    data object ClearError : CreateReminderEvent
}
