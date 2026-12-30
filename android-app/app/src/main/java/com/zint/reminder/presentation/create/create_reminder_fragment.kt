package com.zint.reminder.presentation.create

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.fragment.app.viewModels
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import androidx.lifecycle.repeatOnLifecycle
import androidx.navigation.fragment.findNavController
import com.zint.reminder.R
import com.zint.reminder.data.alarm.AndroidAlarmScheduler
import com.zint.reminder.data.local.ReminderRepositoryImpl
import com.zint.reminder.databinding.FragmentCreateReminderBinding
import com.zint.reminder.domain.model.AlarmSoundOption
import kotlinx.coroutines.launch

class CreateReminderFragment : Fragment() {
    private var viewBinding: FragmentCreateReminderBinding? = null
    private val viewModel: CreateReminderViewModel by viewModels {
        CreateReminderViewModel.createFactory(
            repository = ReminderRepositoryImpl.getInstance(requireContext()),
            alarmScheduler = AndroidAlarmScheduler(requireContext())
        )
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        val binding: FragmentCreateReminderBinding =
            FragmentCreateReminderBinding.inflate(inflater, container, false)
        viewBinding = binding
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        setupClickListeners()
        observeState()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        viewBinding = null
    }

    private fun setupClickListeners() {
        val binding: FragmentCreateReminderBinding = viewBinding ?: return
        binding.buttonCancel.setOnClickListener { findNavController().navigateUp() }
        binding.buttonSave.setOnClickListener { dispatchSaveEvent(binding) }
    }

    private fun dispatchSaveEvent(binding: FragmentCreateReminderBinding) {
        val selectedSound: AlarmSoundOption = when (binding.radioSoundGroup.checkedRadioButtonId) {
            R.id.radio_sound_ringtone -> AlarmSoundOption.RINGTONE
            R.id.radio_sound_notification -> AlarmSoundOption.URGENT_CHIME
            else -> AlarmSoundOption.SYSTEM_ALARM
        }
        viewModel.handleEvent(
            CreateReminderEvent.SaveReminder(
                title = binding.editTitle.text?.toString().orEmpty(),
                note = binding.editNote.text?.toString().orEmpty(),
                hourOfDay = binding.timePicker.hour,
                minuteOfHour = binding.timePicker.minute,
                hasSoundEnabled = binding.switchSound.isChecked,
                hasVibrationEnabled = binding.switchVibrate.isChecked,
                soundOption = selectedSound
            )
        )
    }

    private fun observeState() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.state.collect { state: CreateReminderUiState ->
                    val binding: FragmentCreateReminderBinding = viewBinding ?: return@collect
                    binding.inputLayoutTitle.error = state.titleError
                    if (state.isSaved) {
                        findNavController().navigateUp()
                    }
                }
            }
        }
    }
}
