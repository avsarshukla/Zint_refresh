package com.zint.reminder.presentation.home

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.zint.reminder.databinding.ItemReminderBinding
import com.zint.reminder.domain.model.ReminderItem
import com.zint.reminder.presentation.common.TimeFormatter

class ReminderAdapter(
    private val onToggle: (ReminderItem, Boolean) -> Unit,
    private val onDelete: (ReminderItem) -> Unit
) : ListAdapter<ReminderItem, ReminderAdapter.ReminderViewHolder>(ReminderDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ReminderViewHolder {
        val inflater: LayoutInflater = LayoutInflater.from(parent.context)
        val binding: ItemReminderBinding = ItemReminderBinding.inflate(inflater, parent, false)
        return ReminderViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ReminderViewHolder, position: Int) {
        holder.bindItem(getItem(position))
    }

    inner class ReminderViewHolder(
        private val binding: ItemReminderBinding
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bindItem(reminder: ReminderItem) {
            binding.textTime.text =
                TimeFormatter.formatClockTime(reminder.hourOfDay, reminder.minuteOfHour)
            binding.textTitle.text = reminder.title
            binding.textMeta.text = TimeFormatter.formatReminderMeta(reminder)
            binding.viewArmedDot.visibility = if (reminder.isEnabled) View.VISIBLE else View.INVISIBLE
            binding.textTime.alpha = if (reminder.isEnabled) ACTIVE_ALPHA else MUTED_ALPHA
            binding.switchEnabled.setOnCheckedChangeListener(null)
            binding.switchEnabled.isChecked = reminder.isEnabled
            binding.switchEnabled.setOnCheckedChangeListener { _, isChecked: Boolean ->
                onToggle(reminder, isChecked)
            }
            binding.buttonDelete.setOnClickListener { onDelete(reminder) }
        }
    }

    private class ReminderDiffCallback : DiffUtil.ItemCallback<ReminderItem>() {
        override fun areItemsTheSame(oldItem: ReminderItem, newItem: ReminderItem): Boolean {
            return oldItem.id == newItem.id
        }

        override fun areContentsTheSame(oldItem: ReminderItem, newItem: ReminderItem): Boolean {
            return oldItem == newItem
        }
    }

    companion object {
        private const val ACTIVE_ALPHA: Float = 1.0f
        private const val MUTED_ALPHA: Float = 0.45f
    }
}
