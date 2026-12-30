package com.zint.reminder.presentation.home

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
import androidx.recyclerview.widget.LinearLayoutManager
import com.zint.reminder.R
import com.zint.reminder.data.alarm.AndroidAlarmScheduler
import com.zint.reminder.data.local.ReminderRepositoryImpl
import com.zint.reminder.databinding.FragmentHomeBinding
import com.zint.reminder.domain.model.ReminderItem
import com.google.android.material.snackbar.Snackbar
import kotlinx.coroutines.launch

class HomeFragment : Fragment() {
    private var viewBinding: FragmentHomeBinding? = null
    private val viewModel: HomeViewModel by viewModels {
        HomeViewModel.createFactory(
            repository = ReminderRepositoryImpl.getInstance(requireContext()),
            alarmScheduler = AndroidAlarmScheduler(requireContext())
        )
    }
    private lateinit var reminderAdapter: ReminderAdapter

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        val binding: FragmentHomeBinding = FragmentHomeBinding.inflate(inflater, container, false)
        viewBinding = binding
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        setupRecyclerView()
        setupClickListeners()
        observeState()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        viewBinding = null
    }

    private fun setupRecyclerView() {
        val binding: FragmentHomeBinding = viewBinding ?: return
        reminderAdapter = ReminderAdapter(
            onToggle = { reminder: ReminderItem, isEnabled: Boolean ->
                viewModel.handleEvent(HomeEvent.ToggleReminder(reminder.id, isEnabled))
            },
            onDelete = { reminder: ReminderItem ->
                viewModel.handleEvent(HomeEvent.DeleteReminder(reminder))
            }
        )
        binding.recyclerReminders.layoutManager = LinearLayoutManager(requireContext())
        binding.recyclerReminders.adapter = reminderAdapter
    }

    private fun setupClickListeners() {
        val binding: FragmentHomeBinding = viewBinding ?: return
        binding.fabAddReminder.setOnClickListener {
            findNavController().navigate(R.id.action_home_to_create)
        }
        binding.buttonTestAlarm.setOnClickListener {
            viewModel.handleEvent(HomeEvent.TriggerTestAlarm)
        }
    }

    private fun observeState() {
        viewLifecycleOwner.lifecycleScope.launch {
            viewLifecycleOwner.repeatOnLifecycle(Lifecycle.State.STARTED) {
                viewModel.state.collect { state: HomeUiState ->
                    renderState(state)
                }
            }
        }
    }

    private fun renderState(state: HomeUiState) {
        val binding: FragmentHomeBinding = viewBinding ?: return
        reminderAdapter.submitList(state.reminders)
        binding.containerEmpty.visibility = if (state.isEmpty) View.VISIBLE else View.GONE
        binding.recyclerReminders.visibility = if (state.isEmpty) View.GONE else View.VISIBLE
        val message: String? = state.statusMessage
        if (message != null) {
            Snackbar.make(binding.root, message, Snackbar.LENGTH_SHORT).show()
            viewModel.handleEvent(HomeEvent.ConsumeStatusMessage)
        }
    }
}
