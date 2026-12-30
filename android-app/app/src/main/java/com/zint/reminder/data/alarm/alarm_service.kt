package com.zint.reminder.data.alarm

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import com.zint.reminder.R
import com.zint.reminder.domain.model.AlarmSoundOption
import com.zint.reminder.presentation.alarm.FullScreenAlarmActivity

class AlarmService : Service() {
    private var mediaController: AlarmMediaController? = null
    private var wakeLock: PowerManager.WakeLock? = null

    override fun onBind(intent: Intent?): IBinder? {
        return null
    }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel(this)
        mediaController = AlarmMediaController(this)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val action: String? = intent?.action
        if (action == ACTION_STOP_ALARM) {
            stopAlarmAndFinish()
            return START_NOT_STICKY
        }
        val title: String = intent?.getStringExtra(EXTRA_REMINDER_TITLE)
            ?: getString(R.string.alarm_notification_title)
        val note: String = intent?.getStringExtra(EXTRA_REMINDER_NOTE) ?: ""
        val reminderId: String = intent?.getStringExtra(EXTRA_REMINDER_ID) ?: ""
        val hasSound: Boolean = intent?.getBooleanExtra(EXTRA_SOUND_ENABLED, true) ?: true
        val hasVibration: Boolean = intent?.getBooleanExtra(EXTRA_VIBRATION_ENABLED, true) ?: true
        val soundOption: AlarmSoundOption =
            AlarmSoundOption.findByKey(intent?.getStringExtra(EXTRA_SOUND_OPTION))
        val isTest: Boolean = intent?.getBooleanExtra(EXTRA_IS_TEST, false) ?: false
        acquireScreenWakeLock()
        val fullScreenIntent: Intent = FullScreenAlarmActivity.createIntent(
            context = this,
            reminderId = reminderId,
            title = title,
            note = note,
            hasSoundEnabled = hasSound,
            hasVibrationEnabled = hasVibration,
            soundOption = soundOption,
            isTest = isTest
        )
        val notification: Notification = buildFullScreenNotification(title, note, fullScreenIntent)
        startAlarmForeground(notification)
        mediaController?.startAlarmFeedback(hasSound, hasVibration, soundOption)
        launchFullScreenOverlay(fullScreenIntent)
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        mediaController?.stopAlarmFeedback()
        releaseWakeLock()
        super.onDestroy()
    }

    private fun startAlarmForeground(notification: Notification) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            )
            return
        }
        startForeground(NOTIFICATION_ID, notification)
    }

    private fun buildFullScreenNotification(
        title: String,
        note: String,
        fullScreenIntent: Intent
    ): Notification {
        val fullScreenPendingIntent: PendingIntent = PendingIntent.getActivity(
            this,
            FULL_SCREEN_REQUEST_CODE,
            fullScreenIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val dismissIntent: Intent = Intent(this, AlarmService::class.java).apply {
            action = ACTION_STOP_ALARM
        }
        val dismissPendingIntent: PendingIntent = PendingIntent.getService(
            this,
            DISMISS_REQUEST_CODE,
            dismissIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val bodyText: String = note.ifBlank { getString(R.string.alarm_label_active) }
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_bell)
            .setContentTitle(title)
            .setContentText(bodyText)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(fullScreenPendingIntent)
            .setFullScreenIntent(fullScreenPendingIntent, true)
            .addAction(0, getString(R.string.action_dismiss), dismissPendingIntent)
            .build()
    }

    private fun launchFullScreenOverlay(fullScreenIntent: Intent) {
        try {
            startActivity(fullScreenIntent)
        } catch (err: Exception) {
            // System will still display the full-screen intent notification
        }
    }

    private fun stopAlarmAndFinish() {
        mediaController?.stopAlarmFeedback()
        releaseWakeLock()
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    private fun acquireScreenWakeLock() {
        if (wakeLock?.isHeld == true) return
        val powerManager: PowerManager = getSystemService(Context.POWER_SERVICE) as PowerManager
        val lock: PowerManager.WakeLock = powerManager.newWakeLock(
            PowerManager.PARTIAL_WAKE_LOCK,
            WAKE_LOCK_TAG
        )
        lock.acquire(MAX_WAKE_LOCK_MILLIS)
        wakeLock = lock
    }

    private fun releaseWakeLock() {
        val lock: PowerManager.WakeLock = wakeLock ?: return
        if (lock.isHeld) {
            lock.release()
        }
        wakeLock = null
    }

    companion object {
        const val CHANNEL_ID: String = "zint_fullscreen_alarms"
        const val NOTIFICATION_ID: Int = 4100
        const val ACTION_TRIGGER_ALARM: String = "com.zint.reminder.ACTION_TRIGGER_ALARM"
        const val ACTION_STOP_ALARM: String = "com.zint.reminder.ACTION_STOP_ALARM"
        const val EXTRA_REMINDER_ID: String = "extra_reminder_id"
        const val EXTRA_REMINDER_TITLE: String = "extra_reminder_title"
        const val EXTRA_REMINDER_NOTE: String = "extra_reminder_note"
        const val EXTRA_SOUND_ENABLED: String = "extra_sound_enabled"
        const val EXTRA_VIBRATION_ENABLED: String = "extra_vibration_enabled"
        const val EXTRA_SOUND_OPTION: String = "extra_sound_option"
        const val EXTRA_IS_TEST: String = "extra_is_test"
        private const val FULL_SCREEN_REQUEST_CODE: Int = 4101
        private const val DISMISS_REQUEST_CODE: Int = 4102
        private const val MAX_WAKE_LOCK_MILLIS: Long = 10L * 60L * 1000L
        private const val WAKE_LOCK_TAG: String = "Zint:AlarmWakeLock"

        fun createNotificationChannel(context: Context) {
            val manager: NotificationManager =
                context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val existing: NotificationChannel? = manager.getNotificationChannel(CHANNEL_ID)
            if (existing != null) return
            val channel: NotificationChannel = NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.channel_alarm_name),
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = context.getString(R.string.channel_alarm_description)
                enableVibration(true)
                setSound(null, null)
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            }
            manager.createNotificationChannel(channel)
        }

        fun sendStopIntent(context: Context) {
            val stopIntent: Intent = Intent(context, AlarmService::class.java).apply {
                action = ACTION_STOP_ALARM
            }
            context.startService(stopIntent)
        }
    }
}
