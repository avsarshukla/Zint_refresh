package com.zint.reminder.domain.model

enum class AlarmSoundOption(val storageKey: String, val label: String) {
    SYSTEM_ALARM("system_alarm", "System alarm"),
    RINGTONE("ringtone", "Ringtone"),
    URGENT_CHIME("urgent_chime", "Urgent chime");

    companion object {
        fun findByKey(key: String?): AlarmSoundOption {
            return entries.firstOrNull { option: AlarmSoundOption -> option.storageKey == key }
                ?: SYSTEM_ALARM
        }
    }
}
