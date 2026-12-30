package com.zint.reminder.presentation.home

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.zint.reminder.data.alarm.AndroidAlarmScheduler
import com.zint.reminder.domain.model.AlarmSoundOption
import com.zint.reminder.domain.model.ReminderItem
import com.zint.reminder.domain.repository.AlarmScheduler
import com.zint.reminder.domain.repository.ReminderRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.launchIn
import kotlinx.coroutines.flow.onEach
import kotlinx.coroutines.flow.update
import java.util.Calendar

class HomeViewModel(
    private val repository: ReminderRepository,
    private val alarmScheduler: AlarmScheduler
) : ViewModel() {
    private val mutableState: MutableStateFlow<HomeUiState> = MutableStateFlow(HomeUiState())
    val state: StateFlow<HomeUiState> = mutableState.asStateFlow()

    init {
        observeRemindersList()
    }

    fun handleEvent(event: HomeEvent) {
        when (event) {
            is HomeEvent.ToggleReminder -> executeToggleReminder(event.reminderId, event.isEnabled)
            is HomeEvent.DeleteReminder -> executeDeleteReminder(event.reminder)
            HomeEvent.TriggerTestAlarm -> executeTestAlarm()
            HomeEvent.ConsumeStatusMessage -> mutableState.update { it.copy(statusMessage = null) }
        }
    }

    private fun observeRemindersList() {
        repository.observeReminders()
            .onEach { reminders: List<ReminderItem> ->
                mutableState.update { current: HomeUiState ->
                    current.copy(reminders = reminders, isEmpty = reminders.isEmpty())
                }
            }
            .launchIn(viewModelScope)
    }

    private fun executeToggleReminder(reminderId: String, isEnabled: Boolean) {
        val updated: ReminderItem = repository.toggleReminder(reminderId, isEnabled) ?: return
        if (updated.isEnabled) {
            alarmScheduler.scheduleReminderAlarm(updated)
            return
        }
        alarmScheduler.cancelReminderAlarm(updated)
    }

    private fun executeDeleteReminder(reminder: ReminderItem) {
        alarmScheduler.cancelReminderAlarm(reminder)
        repository.deleteReminder(reminder.id)
    }

    private fun executeTestAlarm() {
        val now: Calendar = Calendar.getInstance()
        val sample: ReminderItem = ReminderItem(
            id = TEST_ALARM_ID,
            title = TEST_ALARM_TITLE,
            note = TEST_ALARM_NOTE,
            hourOfDay = now.get(Calendar.HOUR_OF_DAY),
            minuteOfHour = now.get(Calendar.MINUTE),
            isEnabled = true,
            hasSoundEnabled = true,
            hasVibrationEnabled = true,
            soundOption = AlarmSoundOption.SYSTEM_ALARM
        )
        alarmScheduler.scheduleTestAlarm(sample, AndroidAlarmScheduler.TEST_DELAY_MILLIS)
        mutableState.update { it.copy(statusMessage = TEST_SCHEDULED_TEXT) }
    }

    companion object {
        private const val TEST_ALARM_ID: String = "test_full_screen_alarm"
        private const val TEST_ALARM_TITLE: String = "Full-screen alarm test"
        private const val TEST_ALARM_NOTE: String = "Sound, vibration, and lock-screen wake preview"
        private const val TEST_SCHEDULED_TEXT: String = "Full-screen alarm will fire in 3 seconds"

        fun createFactory(
            repository: ReminderRepository,
            alarmScheduler: AlarmScheduler
        ): ViewModelProvider.Factory {
            return object : ViewModelProvider.Factory {
                @Suppress("UNCHECKED_CAST")
                override fun <T : ViewModel> create(modelClass: Class<T>): T {
                    return HomeViewModel(repository, alarmScheduler) as T
                }
            }
        }
    }
}
