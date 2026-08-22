package com.simon.gymtracker.data

import androidx.room.Dao
import androidx.room.Delete
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import androidx.room.Update
import kotlinx.coroutines.flow.Flow
import java.time.LocalDate

@Dao
interface SessionTypeDao {
    @Query("SELECT * FROM session_types ORDER BY name")
    fun getAll(): Flow<List<SessionType>>

    @Insert
    suspend fun insert(sessionType: SessionType): Long

    @Update
    suspend fun update(sessionType: SessionType)

    @Delete
    suspend fun delete(sessionType: SessionType)
}

@Dao
interface WorkoutSessionDao {
    @Query("SELECT * FROM workout_sessions WHERE date BETWEEN :start AND :end ORDER BY date")
    fun getForRange(start: LocalDate, end: LocalDate): Flow<List<WorkoutSession>>

    @Query("SELECT * FROM workout_sessions WHERE date = :date ORDER BY id")
    fun getForDate(date: LocalDate): Flow<List<WorkoutSession>>

    @Insert
    suspend fun insert(session: WorkoutSession): Long

    @Update
    suspend fun update(session: WorkoutSession)

    @Delete
    suspend fun delete(session: WorkoutSession)
}

@Dao
interface FoodEntryDao {
    @Query("SELECT * FROM food_entries WHERE date = :date ORDER BY id")
    fun getForDate(date: LocalDate): Flow<List<FoodEntry>>

    @Insert
    suspend fun insert(entry: FoodEntry): Long

    @Delete
    suspend fun delete(entry: FoodEntry)
}

@Dao
interface WeightEntryDao {
    @Query("SELECT * FROM weight_entries ORDER BY date")
    fun getAll(): Flow<List<WeightEntry>>

    @Query("SELECT * FROM weight_entries WHERE date = :date LIMIT 1")
    suspend fun getForDate(date: LocalDate): WeightEntry?

    @Query("SELECT * FROM weight_entries ORDER BY date DESC LIMIT 1")
    fun getLatest(): Flow<WeightEntry?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(entry: WeightEntry): Long

    @Delete
    suspend fun delete(entry: WeightEntry)
}
