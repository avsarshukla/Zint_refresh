package com.zint.reminder.presentation.settings

import android.Manifest
import android.os.Build
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.fragment.app.Fragment
import com.zint.reminder.R
import com.zint.reminder.databinding.FragmentSettingsBinding
import com.zint.reminder.presentation.common.AlarmPermissionStatus
import com.zint.reminder.presentation.common.PermissionHelper

class SettingsFragment : Fragment() {
    private var viewBinding: FragmentSettingsBinding? = null
    private val notificationLauncher: ActivityResultLauncher<String> =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) {
            refreshPermissions()
        }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        val binding: FragmentSettingsBinding =
            FragmentSettingsBinding.inflate(inflater, container, false)
        viewBinding = binding
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        setupClickListeners()
    }

    override fun onResume() {
        super.onResume()
        refreshPermissions()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        viewBinding = null
    }

    private fun setupClickListeners() {
        val binding: FragmentSettingsBinding = viewBinding ?: return
        binding.buttonNotifications.setOnClickListener {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                notificationLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
        binding.buttonExactAlarm.setOnClickListener {
            startActivity(PermissionHelper.buildExactAlarmSettingsIntent(requireContext()))
        }
        binding.buttonFullScreen.setOnClickListener {
            startActivity(PermissionHelper.buildFullScreenSettingsIntent(requireContext()))
        }
    }

    private fun refreshPermissions() {
        val binding: FragmentSettingsBinding = viewBinding ?: return
        val status: AlarmPermissionStatus = PermissionHelper.readPermissionStatus(requireContext())
        updatePermissionRow(
            isGranted = status.hasNotifications,
            statusLabel = binding.statusNotifications,
            actionButton = binding.buttonNotifications
        )
        updatePermissionRow(
            isGranted = status.hasExactAlarms,
            statusLabel = binding.statusExactAlarm,
            actionButton = binding.buttonExactAlarm
        )
        updatePermissionRow(
            isGranted = status.hasFullScreenIntent,
            statusLabel = binding.statusFullScreen,
            actionButton = binding.buttonFullScreen
        )
    }

    private fun updatePermissionRow(
        isGranted: Boolean,
        statusLabel: android.widget.TextView,
        actionButton: View
    ) {
        statusLabel.setText(if (isGranted) R.string.status_granted else R.string.status_missing)
        val colorRes: Int = if (isGranted) R.color.color_success else R.color.color_accent
        statusLabel.setTextColor(ContextCompat.getColor(requireContext(), colorRes))
        actionButton.isEnabled = !isGranted
    }
}
