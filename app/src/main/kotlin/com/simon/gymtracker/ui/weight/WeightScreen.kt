package com.simon.gymtracker.ui.weight

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.IconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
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
import com.simon.gymtracker.data.WeightEntry
import com.simon.gymtracker.viewmodel.ViewModelFactory
import com.simon.gymtracker.viewmodel.WeightViewModel
import java.time.LocalDate
import java.time.format.TextStyle
import java.util.Locale

@Composable
fun WeightScreen(factory: ViewModelFactory) {
    val viewModel: WeightViewModel = viewModel(factory = factory)
    val history by viewModel.weightHistory.collectAsState()
    val proteinPerKg by viewModel.proteinPerKg.collectAsState()

    val today = LocalDate.now()
    val todayEntry = remember(history) { history.find { it.date == today } }
    var weightInput by remember(todayEntry) { mutableStateOf(todayEntry?.weightKg?.toString() ?: "") }

    Scaffold { padding ->
        Column(Modifier.fillMaxSize().padding(padding).padding(16.dp)) {
            Text("Poids du jour", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(8.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(
                    value = weightInput,
                    onValueChange = { weightInput = it.filter { c -> c.isDigit() || c == '.' } },
                    label = { Text("Poids (kg)") },
                    keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.weight(1f)
                )
                Spacer(Modifier.width(8.dp))
                val weightValue = weightInput.toDoubleOrNull()
                Button(
                    onClick = { if (weightValue != null) viewModel.setWeight(today, weightValue) },
                    enabled = weightValue != null
                ) { Text("Enregistrer") }
            }
            Spacer(Modifier.height(4.dp))
            Text(
                "Objectif protéines actuel : $proteinPerKg g/kg (réglable dans l'onglet Nutrition)",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Spacer(Modifier.height(24.dp))
            Text("Historique", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(8.dp))

            if (history.isEmpty()) {
                Text(
                    "Aucun poids enregistré pour le moment.",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            } else {
                LazyColumn {
                    items(history.sortedByDescending { it.date }, key = { it.id }) { entry ->
                        WeightRow(entry = entry, onDelete = { viewModel.deleteWeight(entry) })
                    }
                }
            }
        }
    }
}

@Composable
private fun WeightRow(entry: WeightEntry, onDelete: () -> Unit) {
    Card(Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
        Row(
            Modifier.fillMaxWidth().padding(12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                val label = entry.date.dayOfWeek.getDisplayName(TextStyle.SHORT, Locale.FRENCH)
                    .replaceFirstChar { it.uppercase() } + " " + entry.date.dayOfMonth + " " +
                    entry.date.month.getDisplayName(TextStyle.SHORT, Locale.FRENCH) + " " + entry.date.year
                Text(label, style = MaterialTheme.typography.bodyMedium)
                Text("%.1f kg".format(entry.weightKg), fontWeight = FontWeight.SemiBold)
            }
            IconButton(onClick = onDelete) {
                Icon(Icons.Filled.Delete, contentDescription = "Supprimer")
            }
        }
    }
}
