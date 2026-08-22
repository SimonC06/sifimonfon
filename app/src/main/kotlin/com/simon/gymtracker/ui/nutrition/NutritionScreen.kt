package com.simon.gymtracker.ui.nutrition

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.simon.gymtracker.data.FoodEntry
import com.simon.gymtracker.viewmodel.NutritionViewModel
import com.simon.gymtracker.viewmodel.ViewModelFactory
import java.time.LocalDate
import java.time.format.TextStyle
import java.util.Locale
import kotlin.math.roundToInt

@Composable
fun NutritionScreen(factory: ViewModelFactory) {
    val viewModel: NutritionViewModel = viewModel(factory = factory)
    val uiState by viewModel.uiState.collectAsState()

    var showAddDialog by remember { mutableStateOf(false) }
    var showSettingsDialog by remember { mutableStateOf(false) }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = { showAddDialog = true }) {
                Icon(Icons.Filled.Add, contentDescription = "Ajouter un aliment")
            }
        }
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding).padding(16.dp)) {
            DateSelector(
                date = uiState.date,
                onPrevious = { viewModel.selectDate(uiState.date.minusDays(1)) },
                onNext = { viewModel.selectDate(uiState.date.plusDays(1)) },
                onSettings = { showSettingsDialog = true }
            )

            Spacer(Modifier.height(16.dp))

            ProteinProgress(
                current = uiState.totalProteinGrams,
                target = uiState.targetProteinGrams,
                latestWeightKg = uiState.latestWeightKg
            )

            Spacer(Modifier.height(16.dp))

            if (uiState.entries.isEmpty()) {
                Text(
                    "Aucun aliment saisi ce jour-là.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            } else {
                LazyColumn {
                    items(uiState.entries, key = { it.id }) { entry ->
                        FoodRow(entry = entry, onDelete = { viewModel.deleteFood(entry) })
                    }
                }
            }
        }
    }

    if (showAddDialog) {
        AddFoodDialog(
            onDismiss = { showAddDialog = false },
            onConfirm = { name, protein ->
                viewModel.addFood(name, protein)
                showAddDialog = false
            }
        )
    }

    if (showSettingsDialog) {
        ProteinRatioDialog(
            current = uiState.proteinPerKg,
            onDismiss = { showSettingsDialog = false },
            onConfirm = {
                viewModel.setProteinPerKg(it)
                showSettingsDialog = false
            }
        )
    }
}

@Composable
private fun DateSelector(
    date: LocalDate,
    onPrevious: () -> Unit,
    onNext: () -> Unit,
    onSettings: () -> Unit
) {
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconButton(onClick = onPrevious) {
            Icon(Icons.Filled.ChevronLeft, contentDescription = "Jour précédent")
        }
        val label = if (date == LocalDate.now()) {
            "Aujourd'hui"
        } else {
            date.dayOfWeek.getDisplayName(TextStyle.SHORT, Locale.FRENCH)
                .replaceFirstChar { it.uppercase() } + " " + date.dayOfMonth + " " +
                date.month.getDisplayName(TextStyle.SHORT, Locale.FRENCH)
        }
        Text(label, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
        Row {
            IconButton(onClick = onNext) {
                Icon(Icons.Filled.ChevronRight, contentDescription = "Jour suivant")
            }
            IconButton(onClick = onSettings) {
                Icon(Icons.Filled.Settings, contentDescription = "Réglages protéines")
            }
        }
    }
}

@Composable
private fun ProteinProgress(current: Double, target: Double?, latestWeightKg: Double?) {
    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp)) {
            if (target == null) {
                Text("Saisis ton poids dans l'onglet Poids pour calculer ton objectif.")
            } else {
                val progress = (current / target).toFloat().coerceIn(0f, 1f)
                Text(
                    "${current.roundToInt()} g / ${target.roundToInt()} g de protéines",
                    style = MaterialTheme.typography.titleMedium
                )
                Spacer(Modifier.height(8.dp))
                LinearProgressIndicator(
                    progress = { progress },
                    modifier = Modifier.fillMaxWidth().height(8.dp)
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    "Basé sur un poids de ${latestWeightKg?.let { "%.1f".format(it) }} kg",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

@Composable
private fun FoodRow(entry: FoodEntry, onDelete: () -> Unit) {
    Card(Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
        Row(
            Modifier.fillMaxWidth().padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(entry.name, fontWeight = FontWeight.SemiBold)
                Text("${entry.proteinGrams.roundToInt()} g de protéines", style = MaterialTheme.typography.bodySmall)
            }
            IconButton(onClick = onDelete) {
                Icon(Icons.Filled.Delete, contentDescription = "Supprimer")
            }
        }
    }
}

@Composable
private fun AddFoodDialog(
    onDismiss: () -> Unit,
    onConfirm: (String, Double) -> Unit
) {
    var name by remember { mutableStateOf("") }
    var protein by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Ajouter un aliment") },
        text = {
            Column {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Nom (ex: Blanc de poulet 150g)") },
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = protein,
                    onValueChange = { protein = it.filter { c -> c.isDigit() || c == '.' } },
                    label = { Text("Protéines (g)") },
                    keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            val proteinValue = protein.toDoubleOrNull()
            Button(
                onClick = { if (name.isNotBlank() && proteinValue != null) onConfirm(name.trim(), proteinValue) },
                enabled = name.isNotBlank() && proteinValue != null
            ) { Text("Ajouter") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Annuler") }
        }
    )
}

@Composable
private fun ProteinRatioDialog(
    current: Double,
    onDismiss: () -> Unit,
    onConfirm: (Double) -> Unit
) {
    var value by remember { mutableStateOf(current.toString()) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Objectif protéines") },
        text = {
            Column {
                Text("Grammes de protéines par kg de poids de corps.")
                Spacer(Modifier.height(8.dp))
                OutlinedTextField(
                    value = value,
                    onValueChange = { value = it.filter { c -> c.isDigit() || c == '.' } },
                    label = { Text("g / kg") },
                    keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            val v = value.toDoubleOrNull()
            Button(
                onClick = { if (v != null && v > 0) onConfirm(v) },
                enabled = value.toDoubleOrNull() != null
            ) { Text("Enregistrer") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Annuler") }
        }
    )
}
