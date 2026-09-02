import { supabase } from '@/data/client';
import { foodEntryDto, type FoodEntry } from '@/data/dto/foodEntryDto';
import { createFoodEntryInputSchema, type CreateFoodEntryInput } from '@/data/schema/foodEntry';
import { toAppError, ValidationError } from '@/lib/errors';
import { generateId } from '@/lib/uuid';

export async function listFoodEntriesForDate(date: string): Promise<FoodEntry[]> {
  const { data, error } = await supabase.from('food_entries').select('*').eq('date', date).order('created_at');

  if (error) throw toAppError(error);
  return data.map(foodEntryDto);
}

export async function listFoodEntriesInRange(start: string, end: string): Promise<FoodEntry[]> {
  const { data, error } = await supabase
    .from('food_entries')
    .select('*')
    .gte('date', start)
    .lte('date', end)
    .order('date');

  if (error) throw toAppError(error);
  return data.map(foodEntryDto);
}

export async function createFoodEntry(input: CreateFoodEntryInput): Promise<FoodEntry> {
  const parsed = createFoodEntryInputSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError(undefined, { cause: parsed.error });

  const { data, error } = await supabase
    .from('food_entries')
    .insert({
      id: generateId(),
      date: parsed.data.date,
      name: parsed.data.name,
      protein_grams: parsed.data.proteinGrams,
      meal: parsed.data.meal,
      quantity: parsed.data.quantity,
      food_type_id: parsed.data.foodTypeId,
    })
    .select()
    .single();

  if (error) throw toAppError(error);
  return foodEntryDto(data);
}

export async function updateFoodEntryQuantity(id: string, quantity: number, proteinGrams: number): Promise<FoodEntry> {
  const { data, error } = await supabase
    .from('food_entries')
    .update({ quantity, protein_grams: proteinGrams })
    .eq('id', id)
    .select()
    .single();

  if (error) throw toAppError(error);
  return foodEntryDto(data);
}

export async function deleteFoodEntry(id: string): Promise<void> {
  const { error } = await supabase.from('food_entries').delete().eq('id', id);
  if (error) throw toAppError(error);
}
