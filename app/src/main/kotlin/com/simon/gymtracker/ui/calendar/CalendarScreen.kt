package com.simon.gymtracker.ui.calendar

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.simon.gymtracker.data.SessionType
import com.simon.gymtracker.data.WorkoutSession
import com.simon.gymtracker.ui.common.colorFromHex
import com.simon.gymtracker.viewmodel.CalendarViewModel
import com.simon.gymtracker.viewmodel.ViewModelFactory
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.YearMonth
import java.time.format.TextStyle
import java.util.Locale

@Composable
fun CalendarScreen(factory: ViewModelFactory) {
    val viewModel: CalendarViewModel = viewModel(factory = factory)
    val visibleMonth by viewModel.visibleMonth.collectAsState()
    val selectedDate by viewModel.selectedDate.collectAsState()
    val sessionsByDate by viewModel.sessionsByDate.collectAsState()
    val sessionsForSelectedDate by viewModel.sessionsForSelectedDate.collectAsState()
    val sessionTypes by viewModel.sessionTypes.collectAsState()

    var showAddDialog by remember { mutableStateOf(false) }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = { showAddDialog = true }) {
                Icon(Icons.Filled.Add, contentDescription = "Ajouter une séance")
            }
        }
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            MonthHeader(
                visibleMonth = visibleMonth,
                onPrevious = viewModel::goToPreviousMonth,
                onNext = viewModel::goToNextMonth
            )
            MonthGrid(
                visibleMonth = visibleMonth,
                selectedDate = selectedDate,
                sessionsByDate = sessionsByDate,
                sessionTypes = sessionTypes,
                onDateClick = viewModel::selectDate
            )
            Spacer(Modifier.height(8.dp))
            SelectedDaySessions(
                date = selectedDate,
                sessions = sessionsForSelectedDate,
                sessionTypes = sessionTypes,
                onDelete = viewModel::deleteSession
            )
        }
    }

    if (showAddDialog) {
        AddSessionDialog(
            date = selectedDate,
            sessionTypes = sessionTypes,
            onDismiss = { showAddDialog = false },
            onConfirm = { typeId, notes ->
                viewModel.addSession(selectedDate, typeId, notes)
                showAddDialog = false
            }
        )
    }
}

@Composable
private fun MonthHeader(
    visibleMonth: YearMonth,
    onPrevious: () -> Unit,
    onNext: () -> Unit
) {
    Row(
        Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 4.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconButton(onClick = onPrevious) {
            Icon(Icons.Filled.ChevronLeft, contentDescription = "Mois précédent")
        }
        Text(
            text = visibleMonth.month.getDisplayName(TextStyle.FULL, Locale.FRENCH)
                .replaceFirstChar { it.uppercase() } + " " + visibleMonth.year,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold
        )
        IconButton(onClick = onNext) {
            Icon(Icons.Filled.ChevronRight, contentDescription = "Mois suivant")
        }
    }
}

private fun daysToDisplay(month: YearMonth): List<LocalDate> {
    val firstOfMonth = month.atDay(1)
    val lastOfMonth = month.atEndOfMonth()
    val firstDisplayed = firstOfMonth.minusDays(((firstOfMonth.dayOfWeek.value - DayOfWeek.MONDAY.value) + 7L) % 7)
    val lastDisplayed = lastOfMonth.plusDays(((DayOfWeek.SUNDAY.value - lastOfMonth.dayOfWeek.value) + 7L) % 7)
    val days = mutableListOf<LocalDate>()
    var current = firstDisplayed
    while (!current.isAfter(lastDisplayed)) {
        days.add(current)
        current = current.plusDays(1)
    }
    return days
}

@Composable
private fun MonthGrid(
    visibleMonth: YearMonth,
    selectedDate: LocalDate,
    sessionsByDate: Map<LocalDate, List<WorkoutSession>>,
    sessionTypes: List<SessionType>,
    onDateClick: (LocalDate) -> Unit
) {
    val days = remember(visibleMonth) { daysToDisplay(visibleMonth) }
    val typesById = remember(sessionTypes) { sessionTypes.associateBy { it.id } }
    val weekDayLabels = remember {
        (0..6).map { DayOfWeek.of(it + 1).getDisplayName(TextStyle.NARROW, Locale.FRENCH).uppercase() }
    }

    Column(Modifier.fillMaxWidth().padding(horizontal = 8.dp)) {
        Row(Modifier.fillMaxWidth()) {
            weekDayLabels.forEach { label ->
                Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
                    Text(label, style = MaterialTheme.typography.labelSmall)
                }
            }
        }
        days.chunked(7).forEach { week ->
            Row(Modifier.fillMaxWidth()) {
                week.forEach { day ->
                    val isCurrentMonth = YearMonth.from(day) == visibleMonth
                    val isSelected = day == selectedDate
                    val daySessions = sessionsByDate[day].orEmpty()
                    DayCell(
                        day = day,
                        isCurrentMonth = isCurrentMonth,
                        isSelected = isSelected,
                        dotColors = daySessions.mapNotNull { s -> s.sessionTypeId?.let { typesById[it]?.colorHex } },
                        onClick = { onDateClick(day) },
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }
    }
}

@Composable
private fun DayCell(
    day: LocalDate,
    isCurrentMonth: Boolean,
    isSelected: Boolean,
    dotColors: List<String>,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Box(
        modifier
            .aspectRatio(1f)
            .padding(2.dp)
            .clip(CircleShape)
            .background(if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = day.dayOfMonth.toString(),
                color = when {
                    isSelected -> MaterialTheme.colorScheme.onPrimary
                    !isCurrentMonth -> MaterialTheme.colorScheme.onSurface.copy(alpha = 0.35f)
                    else -> MaterialTheme.colorScheme.onSurface
                }
            )
            if (dotColors.isNotEmpty()) {
                Row {
                    dotColors.take(3).forEach { hex ->
                        Box(
                            Modifier
                                .size(4.dp)
                                .padding(horizontal = 1.dp)
                                .clip(CircleShape)
                                .background(colorFromHex(hex))
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SelectedDaySessions(
    date: LocalDate,
    sessions: List<WorkoutSession>,
    sessionTypes: List<SessionType>,
    onDelete: (WorkoutSession) -> Unit
) {
    val typesById = remember(sessionTypes) { sessionTypes.associateBy { it.id } }

    Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp)) {
        Text(
            text = date.dayOfWeek.getDisplayName(TextStyle.FULL, Locale.FRENCH)
                .replaceFirstChar { it.uppercase() } + " " + date.dayOfMonth + " " +
                date.month.getDisplayName(TextStyle.FULL, Locale.FRENCH),
            style = MaterialTheme.typography.titleSmall
        )
        Spacer(Modifier.height(8.dp))
        if (sessions.isEmpty()) {
            Text(
                "Aucune séance ce jour-là.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        } else {
            LazyColumn {
                items(sessions, key = { it.id }) { session ->
                    val type = session.sessionTypeId?.let { typesById[it] }
                    Card(Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
                        Row(
                            Modifier.fillMaxWidth().padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Box(
                                        Modifier
                                            .size(12.dp)
                                            .clip(CircleShape)
                                            .background(colorFromHex(type?.colorHex ?: "#9E9E9E"))
                                    )
                                    Spacer(Modifier.size(8.dp))
                                    Text(type?.name ?: "Sans type", fontWeight = FontWeight.SemiBold)
                                }
                                if (session.notes.isNotBlank()) {
                                    Text(session.notes, style = MaterialTheme.typography.bodySmall)
                                }
                            }
                            IconButton(onClick = { onDelete(session) }) {
                                Icon(Icons.Filled.Delete, contentDescription = "Supprimer")
                            }
                        }
                    }
                }
            }
        }
    }
}

@OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)
@Composable
private fun AddSessionDialog(
    date: LocalDate,
    sessionTypes: List<SessionType>,
    onDismiss: () -> Unit,
    onConfirm: (Long?, String) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    var selectedType by remember { mutableStateOf<SessionType?>(sessionTypes.firstOrNull()) }
    var notes by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Séance du ${date.dayOfMonth}/${date.monthValue}/${date.year}") },
        text = {
            Column {
                if (sessionTypes.isEmpty()) {
                    Text("Crée d'abord un type de séance dans l'onglet Types.")
                } else {
                    ExposedDropdownMenuBox(expanded = expanded, onExpandedChange = { expanded = it }) {
                        OutlinedTextField(
                            value = selectedType?.name ?: "",
                            onValueChange = {},
                            readOnly = true,
                            label = { Text("Type de séance") },
                            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
                            modifier = Modifier.fillMaxWidth()
                        )
                        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                            sessionTypes.forEach { type ->
                                DropdownMenuItem(
                                    text = { Text(type.name) },
                                    onClick = {
                                        selectedType = type
                                        expanded = false
                                    }
                                )
                            }
                        }
                    }
                }
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = notes,
                    onValueChange = { notes = it },
                    label = { Text("Notes (optionnel)") },
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(onClick = { onConfirm(selectedType?.id, notes.trim()) }) { Text("Ajouter") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Annuler") }
        }
    )
}
