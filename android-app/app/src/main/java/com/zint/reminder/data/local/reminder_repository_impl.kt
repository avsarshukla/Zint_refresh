package com.zint.reminder.data.local

import android.content.Context
import com.zint.reminder.domain.model.ReminderItem
import com.zint.reminder.domain.repository.ReminderRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow

class ReminderRepositoryImpl private constructor(
    private val dataSource: ReminderLocalDataSource
) : ReminderRepository {
    private val remindersFlow: MutableStateFlow<List<ReminderItem>> =
        MutableStateFlow(dataSource.readReminders())

    override fun observeReminders(): Flow<List<ReminderItem>> {
        return remindersFlow.asStateFlow()
    }

    override fun getAllReminders(): List<ReminderItem> {
        return dataSource.readReminders()
    }

    override fun getReminderById(id: String): ReminderItem? {
        return dataSource.readReminders().firstOrNull { item: ReminderItem -> item.id == id }
    }

    override fun saveReminder(reminder: ReminderItem) {
        val updated: List<ReminderItem> = dataSource.readReminders()
            .filterNot { item: ReminderItem -> item.id == reminder.id }
            .plus(reminder)
            .sortedWith(compareBy({ it.hourOfDay }, { it.minuteOfHour }))
        dataSource.writeReminders(updated)
        remindersFlow.value = updated
    }

    override fun deleteReminder(id: String) {
        val updated: List<ReminderItem> = dataSource.readReminders()
            .filterNot { item: ReminderItem -> item.id == id }
        dataSource.writeReminders(updated)
        remindersFlow.value = updated
    }

    override fun toggleReminder(id: String, isEnabled: Boolean): ReminderItem? {
        val existing: ReminderItem = getReminderById(id) ?: return null
        val updatedItem: ReminderItem = existing.copy(isEnabled = isEnabled)
        saveReminder(updatedItem)
        return updatedItem
    }

    companion object {
        @Volatile
        private var instance: ReminderRepositoryImpl? = null

        fun getInstance(context: Context): ReminderRepositoryImpl {
            return instance ?: synchronized(this) {
                instance ?: ReminderRepositoryImpl(ReminderLocalDataSource(context))
                    .also { created: ReminderRepositoryImpl -> instance = created }
            }
        }
    }
}
