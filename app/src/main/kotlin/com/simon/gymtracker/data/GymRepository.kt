package com.simon.gymtracker.data

import android.content.Context
import java.time.LocalDate

class GymRepository(context: Context) {
    private val db = AppDatabase.get(context)
    private val settings = SettingsStore(context)

    private val sessionTypeDao = db.sessionTypeDao()
    private val workoutSessionDao = db.workoutSessionDao()
    private val foodEntryDao = db.foodEntryDao()
    private val weightEntryDao = db.weightEntryDao()

    // Session types
    fun sessionTypes() = sessionTypeDao.getAll()
    suspend fun addSessionType(name: String, colorHex: String) =
        sessionTypeDao.insert(SessionType(name = name, colorHex = colorHex))
    suspend fun updateSessionType(type: SessionType) = sessionTypeDao.update(type)
    suspend fun deleteSessionType(type: SessionType) = sessionTypeDao.delete(type)

    // Workout sessions
    fun sessionsForRange(start: LocalDate, end: LocalDate) = workoutSessionDao.getForRange(start, end)
    fun sessionsForDate(date: LocalDate) = workoutSessionDao.getForDate(date)
    suspend fun addSession(date: LocalDate, sessionTypeId: Long?, notes: String) =
        workoutSessionDao.insert(WorkoutSession(date = date, sessionTypeId = sessionTypeId, notes = notes))
    suspend fun updateSession(session: WorkoutSession) = workoutSessionDao.update(session)
    suspend fun deleteSession(session: WorkoutSession) = workoutSessionDao.delete(session)

    // Food / protein
    fun foodForDate(date: LocalDate) = foodEntryDao.getForDate(date)
    suspend fun addFood(date: LocalDate, name: String, proteinGrams: Double) =
        foodEntryDao.insert(FoodEntry(date = date, name = name, proteinGrams = proteinGrams))
    suspend fun deleteFood(entry: FoodEntry) = foodEntryDao.delete(entry)

    // Weight
    fun weightHistory() = weightEntryDao.getAll()
    fun latestWeight() = weightEntryDao.getLatest()
    suspend fun weightForDate(date: LocalDate) = weightEntryDao.getForDate(date)
    suspend fun setWeight(date: LocalDate, weightKg: Double) {
        val existing = weightEntryDao.getForDate(date)
        weightEntryDao.upsert(WeightEntry(id = existing?.id ?: 0, date = date, weightKg = weightKg))
    }
    suspend fun deleteWeight(entry: WeightEntry) = weightEntryDao.delete(entry)

    // Protein target
    val proteinPerKg = settings.proteinPerKg
    fun setProteinPerKg(value: Double) = settings.setProteinPerKg(value)
}
