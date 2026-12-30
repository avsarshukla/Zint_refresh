package com.zint.reminder.domain.repository

import com.zint.reminder.domain.model.ReminderItem
import kotlinx.coroutines.flow.Flow

interface ReminderRepository {
    fun observeReminders(): Flow<List<ReminderItem>>
    fun getAllReminders(): List<ReminderItem>
    fun getReminderById(id: String): ReminderItem?
    fun saveReminder(reminder: ReminderItem)
    fun deleteReminder(id: String)
    fun toggleReminder(id: String, isEnabled: Boolean): ReminderItem?
}
