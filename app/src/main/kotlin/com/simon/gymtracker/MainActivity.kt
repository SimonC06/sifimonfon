package com.simon.gymtracker

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.simon.gymtracker.data.GymRepository
import com.simon.gymtracker.ui.GymApp
import com.simon.gymtracker.ui.theme.GymTrackerTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val repository = GymRepository(applicationContext)

        setContent {
            GymTrackerTheme {
                GymApp(repository)
            }
        }
    }
}
