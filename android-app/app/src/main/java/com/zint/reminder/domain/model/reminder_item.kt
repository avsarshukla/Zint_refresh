package com.zint.reminder.domain.model

data class ReminderItem(
    val id: String,
    val title: String,
    val note: String = "",
    val hourOfDay: Int,
    val minuteOfHour: Int,
    val isEnabled: Boolean = true,
    val hasSoundEnabled: Boolean = true,
    val hasVibrationEnabled: Boolean = true,
    val soundOption: AlarmSoundOption = AlarmSoundOption.SYSTEM_ALARM,
    val createdAtMillis: Long = System.currentTimeMillis()
) {
    init {
        require(hourOfDay in MIN_HOUR..MAX_HOUR) { "hourOfDay must be between $MIN_HOUR and $MAX_HOUR" }
        require(minuteOfHour in MIN_MINUTE..MAX_MINUTE) { "minuteOfHour must be between $MIN_MINUTE and $MAX_MINUTE" }
    }

    fun getRequestCode(): Int {
        return id.hashCode() and REQUEST_CODE_MASK
    }

    companion object {
        const val MIN_HOUR: Int = 0
        const val MAX_HOUR: Int = 23
        const val MIN_MINUTE: Int = 0
        const val MAX_MINUTE: Int = 59
        private const val REQUEST_CODE_MASK: Int = 0x7FFFFFFF
    }
}
