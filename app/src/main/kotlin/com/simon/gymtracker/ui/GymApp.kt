package com.simon.gymtracker.ui

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.MonitorWeight
import androidx.compose.material.icons.filled.Restaurant
import androidx.compose.material.icons.filled.Style
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.foundation.layout.padding
import androidx.compose.ui.Modifier
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.simon.gymtracker.data.GymRepository
import com.simon.gymtracker.ui.calendar.CalendarScreen
import com.simon.gymtracker.ui.nutrition.NutritionScreen
import com.simon.gymtracker.ui.sessiontypes.SessionTypesScreen
import com.simon.gymtracker.ui.weight.WeightScreen
import com.simon.gymtracker.viewmodel.ViewModelFactory

private data class TopDestination(
    val route: String,
    val label: String,
    val icon: androidx.compose.ui.graphics.vector.ImageVector
)

private val destinations = listOf(
    TopDestination("calendar", "Calendrier", Icons.Filled.CalendarMonth),
    TopDestination("types", "Types", Icons.Filled.Style),
    TopDestination("nutrition", "Nutrition", Icons.Filled.Restaurant),
    TopDestination("weight", "Poids", Icons.Filled.MonitorWeight)
)

@Composable
fun GymApp(repository: GymRepository) {
    val navController = rememberNavController()
    val factory = ViewModelFactory(repository)

    Scaffold(
        bottomBar = {
            val backStackEntry by navController.currentBackStackEntryAsState()
            val currentRoute = backStackEntry?.destination

            NavigationBar {
                destinations.forEach { dest ->
                    val selected = currentRoute?.hierarchy?.any { it.route == dest.route } == true
                    NavigationBarItem(
                        selected = selected,
                        onClick = {
                            navController.navigate(dest.route) {
                                popUpTo(navController.graph.findStartDestination().id) {
                                    saveState = true
                                }
                                launchSingleTop = true
                                restoreState = true
                            }
                        },
                        icon = { Icon(dest.icon, contentDescription = dest.label) },
                        label = { Text(dest.label) }
                    )
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = "calendar",
            modifier = Modifier.padding(innerPadding)
        ) {
            composable("calendar") { CalendarScreen(factory) }
            composable("types") { SessionTypesScreen(factory) }
            composable("nutrition") { NutritionScreen(factory) }
            composable("weight") { WeightScreen(factory) }
        }
    }
}
