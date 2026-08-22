package com.simon.gymtracker.data

import android.content.Context
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

class SettingsStore(context: Context) {
    private val prefs = context.applicationContext
        .getSharedPreferences("gymtracker_settings", Context.MODE_PRIVATE)

    private val _proteinPerKg = MutableStateFlow(
        prefs.getFloat(KEY_PROTEIN_PER_KG, DEFAULT_PROTEIN_PER_KG).toDouble()
    )
    val proteinPerKg: StateFlow<Double> = _proteinPerKg

    fun setProteinPerKg(value: Double) {
        prefs.edit().putFloat(KEY_PROTEIN_PER_KG, value.toFloat()).apply()
        _proteinPerKg.value = value
    }

    companion object {
        private const val KEY_PROTEIN_PER_KG = "protein_per_kg"
        const val DEFAULT_PROTEIN_PER_KG = 1.8f
    }
}
