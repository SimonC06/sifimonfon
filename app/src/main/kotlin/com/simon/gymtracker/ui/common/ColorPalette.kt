package com.simon.gymtracker.ui.common

import androidx.compose.ui.graphics.Color

val SessionTypeColors = listOf(
    "#EF5350", // rouge
    "#FF9800", // orange
    "#FFCA28", // jaune
    "#66BB6A", // vert
    "#26A69A", // teal
    "#42A5F5", // bleu
    "#7E57C2", // violet
    "#EC407A"  // rose
)

fun colorFromHex(hex: String): Color = try {
    Color(android.graphics.Color.parseColor(hex))
} catch (e: IllegalArgumentException) {
    Color(0xFF6750A4)
}
