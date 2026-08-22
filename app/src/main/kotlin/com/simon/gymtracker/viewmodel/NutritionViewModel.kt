package com.simon.gymtracker.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.simon.gymtracker.data.FoodEntry
import com.simon.gymtracker.data.GymRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate

data class NutritionUiState(
    val date: LocalDate = LocalDate.now(),
    val entries: List<FoodEntry> = emptyList(),
    val totalProteinGrams: Double = 0.0,
    val targetProteinGrams: Double? = null,
    val latestWeightKg: Double? = null,
    val proteinPerKg: Double = 1.8
)

@OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
class NutritionViewModel(private val repository: GymRepository) : ViewModel() {

    private val _selectedDate = MutableStateFlow(LocalDate.now())
    val selectedDate: StateFlow<LocalDate> = _selectedDate

    val uiState: StateFlow<NutritionUiState> = combine(
        _selectedDate,
        _selectedDate.flatMapLatest { repository.foodForDate(it) },
        repository.latestWeight(),
        repository.proteinPerKg
    ) { date, entries, latestWeight, ratio ->
        val total = entries.sumOf { it.proteinGrams }
        NutritionUiState(
            date = date,
            entries = entries,
            totalProteinGrams = total,
            targetProteinGrams = latestWeight?.weightKg?.times(ratio),
            latestWeightKg = latestWeight?.weightKg,
            proteinPerKg = ratio
        )
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), NutritionUiState())

    fun selectDate(date: LocalDate) {
        _selectedDate.value = date
    }

    fun addFood(name: String, proteinGrams: Double) {
        viewModelScope.launch { repository.addFood(_selectedDate.value, name, proteinGrams) }
    }

    fun deleteFood(entry: FoodEntry) {
        viewModelScope.launch { repository.deleteFood(entry) }
    }

    fun setProteinPerKg(value: Double) {
        repository.setProteinPerKg(value)
    }
}
