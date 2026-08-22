package com.simon.gymtracker.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewmodel.CreationExtras
import com.simon.gymtracker.data.GymRepository

class ViewModelFactory(private val repository: GymRepository) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>, extras: CreationExtras): T = when {
        modelClass.isAssignableFrom(CalendarViewModel::class.java) -> CalendarViewModel(repository) as T
        modelClass.isAssignableFrom(SessionTypesViewModel::class.java) -> SessionTypesViewModel(repository) as T
        modelClass.isAssignableFrom(NutritionViewModel::class.java) -> NutritionViewModel(repository) as T
        modelClass.isAssignableFrom(WeightViewModel::class.java) -> WeightViewModel(repository) as T
        else -> throw IllegalArgumentException("Unknown ViewModel class ${modelClass.name}")
    }
}
