package com.simon.gymtracker.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.simon.gymtracker.data.GymRepository
import com.simon.gymtracker.data.SessionType
import com.simon.gymtracker.data.WorkoutSession
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.YearMonth

@OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
class CalendarViewModel(private val repository: GymRepository) : ViewModel() {

    private val _visibleMonth = MutableStateFlow(YearMonth.now())
    val visibleMonth: StateFlow<YearMonth> = _visibleMonth

    private val _selectedDate = MutableStateFlow(LocalDate.now())
    val selectedDate: StateFlow<LocalDate> = _selectedDate

    val sessionTypes: StateFlow<List<SessionType>> = repository.sessionTypes()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val sessionsByDate: StateFlow<Map<LocalDate, List<WorkoutSession>>> = _visibleMonth
        .flatMapLatest { month ->
            val start = month.atDay(1).minusDays(6)
            val end = month.atEndOfMonth().plusDays(6)
            repository.sessionsForRange(start, end)
        }
        .combine(_visibleMonth) { sessions, _ -> sessions.groupBy { it.date } }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyMap())

    val sessionsForSelectedDate: StateFlow<List<WorkoutSession>> = _selectedDate
        .flatMapLatest { date -> repository.sessionsForDate(date) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun goToPreviousMonth() {
        _visibleMonth.value = _visibleMonth.value.minusMonths(1)
    }

    fun goToNextMonth() {
        _visibleMonth.value = _visibleMonth.value.plusMonths(1)
    }

    fun selectDate(date: LocalDate) {
        _selectedDate.value = date
    }

    fun addSession(date: LocalDate, sessionTypeId: Long?, notes: String) {
        viewModelScope.launch { repository.addSession(date, sessionTypeId, notes) }
    }

    fun updateSession(session: WorkoutSession) {
        viewModelScope.launch { repository.updateSession(session) }
    }

    fun deleteSession(session: WorkoutSession) {
        viewModelScope.launch { repository.deleteSession(session) }
    }
}
