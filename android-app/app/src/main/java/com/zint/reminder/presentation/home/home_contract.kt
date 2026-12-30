package com.zint.reminder.presentation.home

import com.zint.reminder.domain.model.ReminderItem

data class HomeUiState(
    val reminders: List<ReminderItem> = emptyList(),
    val isEmpty: Boolean = true,
    val statusMessage: String? = null
)

sealed interface HomeEvent {
    data class ToggleReminder(val reminderId: String, val isEnabled: Boolean) : HomeEvent
    data class DeleteReminder(val reminder: ReminderItem) : HomeEvent
    data object TriggerTestAlarm : HomeEvent
    data object ConsumeStatusMessage : HomeEvent
}
