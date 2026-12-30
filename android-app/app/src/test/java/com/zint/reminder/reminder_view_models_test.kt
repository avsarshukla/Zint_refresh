package com.zint.reminder

import com.zint.reminder.domain.model.AlarmSoundOption
import com.zint.reminder.domain.model.ReminderItem
import com.zint.reminder.domain.repository.AlarmScheduler
import com.zint.reminder.domain.repository.ReminderRepository
import com.zint.reminder.presentation.create.CreateReminderEvent
import com.zint.reminder.presentation.create.CreateReminderViewModel
import com.zint.reminder.presentation.home.HomeEvent
import com.zint.reminder.presentation.home.HomeViewModel
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.advanceUntilIdle
import kotlinx.coroutines.test.resetMain
import kotlinx.coroutines.test.runTest
import kotlinx.coroutines.test.setMain
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

@OptIn(ExperimentalCoroutinesApi::class)
class ReminderViewModelsTest {
    private val testDispatcher = StandardTestDispatcher()

    @Before
    fun setUp() {
        Dispatchers.setMain(testDispatcher)
    }

    @After
    fun tearDown() {
        Dispatchers.resetMain()
    }

    @Test
    fun saveReminder_withBlankTitle_setsValidationError() = runTest {
        val mockRepository: FakeReminderRepository = FakeReminderRepository()
        val mockScheduler: FakeAlarmScheduler = FakeAlarmScheduler()
        val viewModel: CreateReminderViewModel =
            CreateReminderViewModel(mockRepository, mockScheduler)
        viewModel.handleEvent(
            CreateReminderEvent.SaveReminder(
                title = "   ",
                note = "",
                hourOfDay = 8,
                minuteOfHour = 0,
                hasSoundEnabled = true,
                hasVibrationEnabled = true,
                soundOption = AlarmSoundOption.SYSTEM_ALARM
            )
        )
        assertNotNull(viewModel.state.value.titleError)
        assertFalse(viewModel.state.value.isSaved)
        assertEquals(0, mockScheduler.scheduledCount)
    }

    @Test
    fun saveReminder_withValidInput_savesAndSchedulesAlarm() = runTest {
        val mockRepository: FakeReminderRepository = FakeReminderRepository()
        val mockScheduler: FakeAlarmScheduler = FakeAlarmScheduler()
        val viewModel: CreateReminderViewModel =
            CreateReminderViewModel(mockRepository, mockScheduler)
        viewModel.handleEvent(
            CreateReminderEvent.SaveReminder(
                title = "Stand up meeting",
                note = "Join room",
                hourOfDay = 10,
                minuteOfHour = 15,
                hasSoundEnabled = true,
                hasVibrationEnabled = true,
                soundOption = AlarmSoundOption.RINGTONE
            )
        )
        assertTrue(viewModel.state.value.isSaved)
        assertEquals(1, mockRepository.getAllReminders().size)
        assertEquals(1, mockScheduler.scheduledCount)
    }

    @Test
    fun toggleAndDeleteReminder_updatesSchedulerAndState() = runTest {
        val inputReminder: ReminderItem = ReminderItem(
            id = "rem-10",
            title = "Hydrate",
            hourOfDay = 11,
            minuteOfHour = 0,
            isEnabled = true
        )
        val mockRepository: FakeReminderRepository = FakeReminderRepository(listOf(inputReminder))
        val mockScheduler: FakeAlarmScheduler = FakeAlarmScheduler()
        val viewModel: HomeViewModel = HomeViewModel(mockRepository, mockScheduler)
        advanceUntilIdle()
        viewModel.handleEvent(HomeEvent.ToggleReminder(inputReminder.id, isEnabled = false))
        assertEquals(1, mockScheduler.canceledCount)
        viewModel.handleEvent(HomeEvent.DeleteReminder(inputReminder))
        advanceUntilIdle()
        assertTrue(viewModel.state.value.isEmpty)
        assertEquals(2, mockScheduler.canceledCount)
    }

    @Test
    fun triggerTestAlarm_schedulesTestAlarmAndSetsStatusMessage() = runTest {
        val mockRepository: FakeReminderRepository = FakeReminderRepository()
        val mockScheduler: FakeAlarmScheduler = FakeAlarmScheduler()
        val viewModel: HomeViewModel = HomeViewModel(mockRepository, mockScheduler)
        advanceUntilIdle()
        viewModel.handleEvent(HomeEvent.TriggerTestAlarm)
        assertEquals(1, mockScheduler.testScheduledCount)
        assertNotNull(viewModel.state.value.statusMessage)
    }

    private class FakeReminderRepository(
        initial: List<ReminderItem> = emptyList()
    ) : ReminderRepository {
        private val flow: MutableStateFlow<List<ReminderItem>> = MutableStateFlow(initial)

        override fun observeReminders(): Flow<List<ReminderItem>> = flow

        override fun getAllReminders(): List<ReminderItem> = flow.value

        override fun getReminderById(id: String): ReminderItem? {
            return flow.value.firstOrNull { item: ReminderItem -> item.id == id }
        }

        override fun saveReminder(reminder: ReminderItem) {
            flow.value = flow.value.filterNot { it.id == reminder.id }.plus(reminder)
        }

        override fun deleteReminder(id: String) {
            flow.value = flow.value.filterNot { it.id == id }
        }

        override fun toggleReminder(id: String, isEnabled: Boolean): ReminderItem? {
            val target: ReminderItem = getReminderById(id) ?: return null
            val updated: ReminderItem = target.copy(isEnabled = isEnabled)
            saveReminder(updated)
            return updated
        }
    }

    private class FakeAlarmScheduler : AlarmScheduler {
        var scheduledCount: Int = 0
        var testScheduledCount: Int = 0
        var canceledCount: Int = 0

        override fun scheduleReminderAlarm(reminder: ReminderItem): Long {
            scheduledCount += 1
            return 0L
        }

        override fun scheduleSnoozeAlarm(reminder: ReminderItem, delayMillis: Long): Long {
            scheduledCount += 1
            return 0L
        }

        override fun scheduleTestAlarm(reminder: ReminderItem, delayMillis: Long): Long {
            testScheduledCount += 1
            return 0L
        }

        override fun cancelReminderAlarm(reminder: ReminderItem) {
            canceledCount += 1
        }

        override fun canScheduleExactAlarms(): Boolean = true
    }
}
