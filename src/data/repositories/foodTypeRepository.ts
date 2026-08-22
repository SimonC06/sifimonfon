import { supabase } from '@/data/client';
import { foodTypeDto, type FoodType } from '@/data/dto/foodTypeDto';
import { createFoodTypeInputSchema, type CreateFoodTypeInput } from '@/data/schema/foodType';
import { toAppError, ValidationError } from '@/lib/errors';
import { generateId } from '@/lib/uuid';

export async function listFoodTypes(): Promise<FoodType[]> {
  const { data, error } = await supabase.from('food_types').select('*').order('name');

  if (error) throw toAppError(error);
  return data.map(foodTypeDto);
}

export async function createFoodType(input: CreateFoodTypeInput): Promise<FoodType> {
  const parsed = createFoodTypeInputSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError(undefined, { cause: parsed.error });

  const { data, error } = await supabase
    .from('food_types')
    .insert({ id: generateId(), name: parsed.data.name, protein_grams: parsed.data.proteinGrams })
    .select()
    .single();

  if (error) throw toAppError(error);
  return foodTypeDto(data);
}

export async function deleteFoodType(id: string): Promise<void> {
  const { error } = await supabase.from('food_types').delete().eq('id', id);
  if (error) throw toAppError(error);
}
