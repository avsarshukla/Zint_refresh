package com.zint.reminder.presentation.create

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.zint.reminder.domain.model.ReminderItem
import com.zint.reminder.domain.repository.AlarmScheduler
import com.zint.reminder.domain.repository.ReminderRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.util.UUID

class CreateReminderViewModel(
    private val repository: ReminderRepository,
    private val alarmScheduler: AlarmScheduler
) : ViewModel() {
    private val mutableState: MutableStateFlow<CreateReminderUiState> =
        MutableStateFlow(CreateReminderUiState())
    val state: StateFlow<CreateReminderUiState> = mutableState.asStateFlow()

    fun handleEvent(event: CreateReminderEvent) {
        when (event) {
            is CreateReminderEvent.SaveReminder -> executeSaveReminder(event)
            CreateReminderEvent.ClearError -> mutableState.update { it.copy(titleError = null) }
        }
    }

    private fun executeSaveReminder(event: CreateReminderEvent.SaveReminder) {
        val cleanTitle: String = event.title.trim()
        if (cleanTitle.isEmpty()) {
            mutableState.update { it.copy(titleError = EMPTY_TITLE_ERROR) }
            return
        }
        val reminder: ReminderItem = ReminderItem(
            id = UUID.randomUUID().toString(),
            title = cleanTitle,
            note = event.note.trim(),
            hourOfDay = event.hourOfDay,
            minuteOfHour = event.minuteOfHour,
            isEnabled = true,
            hasSoundEnabled = event.hasSoundEnabled,
            hasVibrationEnabled = event.hasVibrationEnabled,
            soundOption = event.soundOption
        )
        repository.saveReminder(reminder)
        alarmScheduler.scheduleReminderAlarm(reminder)
        mutableState.update { CreateReminderUiState(titleError = null, isSaved = true) }
    }

    companion object {
        private const val EMPTY_TITLE_ERROR: String = "Enter a reminder title"

        fun createFactory(
            repository: ReminderRepository,
            alarmScheduler: AlarmScheduler
        ): ViewModelProvider.Factory {
            return object : ViewModelProvider.Factory {
                @Suppress("UNCHECKED_CAST")
                override fun <T : ViewModel> create(modelClass: Class<T>): T {
                    return CreateReminderViewModel(repository, alarmScheduler) as T
                }
            }
        }
    }
}
