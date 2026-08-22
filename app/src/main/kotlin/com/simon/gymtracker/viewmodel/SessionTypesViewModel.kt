package com.simon.gymtracker.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.simon.gymtracker.data.GymRepository
import com.simon.gymtracker.data.SessionType
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class SessionTypesViewModel(private val repository: GymRepository) : ViewModel() {

    val sessionTypes: StateFlow<List<SessionType>> = repository.sessionTypes()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun addSessionType(name: String, colorHex: String) {
        viewModelScope.launch { repository.addSessionType(name, colorHex) }
    }

    fun updateSessionType(type: SessionType) {
        viewModelScope.launch { repository.updateSessionType(type) }
    }

    fun deleteSessionType(type: SessionType) {
        viewModelScope.launch { repository.deleteSessionType(type) }
    }
}
