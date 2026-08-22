package com.simon.gymtracker.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.simon.gymtracker.data.GymRepository
import com.simon.gymtracker.data.WeightEntry
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate

class WeightViewModel(private val repository: GymRepository) : ViewModel() {

    val weightHistory: StateFlow<List<WeightEntry>> = repository.weightHistory()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val proteinPerKg: StateFlow<Double> = repository.proteinPerKg

    fun setWeight(date: LocalDate, weightKg: Double) {
        viewModelScope.launch { repository.setWeight(date, weightKg) }
    }

    fun deleteWeight(entry: WeightEntry) {
        viewModelScope.launch { repository.deleteWeight(entry) }
    }

    fun setProteinPerKg(value: Double) {
        repository.setProteinPerKg(value)
    }
}
