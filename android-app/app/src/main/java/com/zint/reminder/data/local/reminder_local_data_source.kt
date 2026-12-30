package com.zint.reminder.data.local

import android.content.Context
import android.content.SharedPreferences
import com.zint.reminder.domain.model.AlarmSoundOption
import com.zint.reminder.domain.model.ReminderItem
import org.json.JSONArray
import org.json.JSONObject

class ReminderLocalDataSource(context: Context) {
    private val preferences: SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun readReminders(): List<ReminderItem> {
        val rawJson: String = preferences.getString(KEY_REMINDERS, EMPTY_ARRAY) ?: EMPTY_ARRAY
        val jsonArray: JSONArray = JSONArray(rawJson)
        val result: MutableList<ReminderItem> = mutableListOf()
        for (i in 0 until jsonArray.length()) {
            val item: ReminderItem? = parseItem(jsonArray.optJSONObject(i))
            if (item != null) {
                result.add(item)
            }
        }
        return result.sortedWith(compareBy({ it.hourOfDay }, { it.minuteOfHour }))
    }

    fun writeReminders(reminders: List<ReminderItem>) {
        val jsonArray: JSONArray = JSONArray()
        reminders.forEach { reminder: ReminderItem ->
            jsonArray.put(serializeItem(reminder))
        }
        preferences.edit().putString(KEY_REMINDERS, jsonArray.toString()).apply()
    }

    private fun serializeItem(reminder: ReminderItem): JSONObject {
        return JSONObject().apply {
            put(FIELD_ID, reminder.id)
            put(FIELD_TITLE, reminder.title)
            put(FIELD_NOTE, reminder.note)
            put(FIELD_HOUR, reminder.hourOfDay)
            put(FIELD_MINUTE, reminder.minuteOfHour)
            put(FIELD_ENABLED, reminder.isEnabled)
            put(FIELD_SOUND_ENABLED, reminder.hasSoundEnabled)
            put(FIELD_VIBRATION_ENABLED, reminder.hasVibrationEnabled)
            put(FIELD_SOUND_OPTION, reminder.soundOption.storageKey)
            put(FIELD_CREATED_AT, reminder.createdAtMillis)
        }
    }

    private fun parseItem(json: JSONObject?): ReminderItem? {
        if (json == null) return null
        val id: String = json.optString(FIELD_ID, "")
        val title: String = json.optString(FIELD_TITLE, "")
        if (id.isBlank() || title.isBlank()) return null
        return try {
            ReminderItem(
                id = id,
                title = title,
                note = json.optString(FIELD_NOTE, ""),
                hourOfDay = json.optInt(FIELD_HOUR, DEFAULT_HOUR),
                minuteOfHour = json.optInt(FIELD_MINUTE, DEFAULT_MINUTE),
                isEnabled = json.optBoolean(FIELD_ENABLED, true),
                hasSoundEnabled = json.optBoolean(FIELD_SOUND_ENABLED, true),
                hasVibrationEnabled = json.optBoolean(FIELD_VIBRATION_ENABLED, true),
                soundOption = AlarmSoundOption.findByKey(json.optString(FIELD_SOUND_OPTION)),
                createdAtMillis = json.optLong(FIELD_CREATED_AT, 0L)
            )
        } catch (err: IllegalArgumentException) {
            null
        }
    }

    companion object {
        private const val PREFS_NAME: String = "zint_reminders_store"
        private const val KEY_REMINDERS: String = "reminders_json"
        private const val EMPTY_ARRAY: String = "[]"
        private const val DEFAULT_HOUR: Int = 8
        private const val DEFAULT_MINUTE: Int = 0
        private const val FIELD_ID: String = "id"
        private const val FIELD_TITLE: String = "title"
        private const val FIELD_NOTE: String = "note"
        private const val FIELD_HOUR: String = "hourOfDay"
        private const val FIELD_MINUTE: String = "minuteOfHour"
        private const val FIELD_ENABLED: String = "isEnabled"
        private const val FIELD_SOUND_ENABLED: String = "hasSoundEnabled"
        private const val FIELD_VIBRATION_ENABLED: String = "hasVibrationEnabled"
        private const val FIELD_SOUND_OPTION: String = "soundOption"
        private const val FIELD_CREATED_AT: String = "createdAtMillis"
    }
}
