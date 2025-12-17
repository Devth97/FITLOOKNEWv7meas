import { supabase } from './supabaseClient';
import { CustomerMeasurement, ShirtMeasurements, PantMeasurements } from '../types';

export const getEmptyShirtMeasurements = (): ShirtMeasurements => ({
  length: null,
  shoulder: null,
  sleeve_full: null,
  sleeve_half: null,
  sleeve_short: null,
  chest: null,
  waist: null,
  seat: null,
  collar: null,
  cuff: null,
});

export const getEmptyPantMeasurements = (): PantMeasurements => ({
  length: null,
  round: null,
  waist: null,
  seat: null,
  thighs: null,
  knee: null,
  bottom: null,
});

export async function searchCustomerMeasurements(
  query: string
): Promise<CustomerMeasurement[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const isNumeric = /^\d+$/.test(query.trim());

  let supabaseQuery = supabase
    .from('customer_measurements')
    .select('*')
    .eq('shop_owner_id', user.id);

  if (isNumeric) {
    supabaseQuery = supabaseQuery.ilike('phone_number', `%${query}%`);
  } else {
    supabaseQuery = supabaseQuery.ilike('customer_name', `%${query}%`);
  }

  const { data, error } = await supabaseQuery.limit(10);

  if (error) {
    console.error('Error searching customers:', error);
    return [];
  }

  return data || [];
}

export async function getCustomerMeasurementById(
  id: string
): Promise<CustomerMeasurement | null> {
  const { data, error } = await supabase
    .from('customer_measurements')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching customer:', error);
    return null;
  }

  return data;
}

export async function getCustomerMeasurementByPhone(
  phoneNumber: string
): Promise<CustomerMeasurement | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('customer_measurements')
    .select('*')
    .eq('shop_owner_id', user.id)
    .eq('phone_number', phoneNumber)
    .single();

  if (error) {
    if (error.code !== 'PGRST116') {
      console.error('Error fetching customer by phone:', error);
    }
    return null;
  }

  return data;
}

export async function createCustomerMeasurement(
  customerName: string,
  phoneNumber: string,
  shirt: ShirtMeasurements,
  pant: PantMeasurements,
  notes: string | null
): Promise<{ data: CustomerMeasurement | null; error: string | null }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'User not authenticated' };

  const { data, error } = await supabase
    .from('customer_measurements')
    .insert({
      shop_owner_id: user.id,
      customer_name: customerName,
      phone_number: phoneNumber,
      shirt,
      pant,
      notes,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return { data: null, error: 'A customer with this phone number already exists.' };
    }
    return { data: null, error: error.message };
  }

  return { data, error: null };
}

export async function updateCustomerMeasurement(
  id: string,
  customerName: string,
  phoneNumber: string,
  shirt: ShirtMeasurements,
  pant: PantMeasurements,
  notes: string | null
): Promise<{ data: CustomerMeasurement | null; error: string | null }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'User not authenticated' };

  const { data, error } = await supabase
    .from('customer_measurements')
    .update({
      customer_name: customerName,
      phone_number: phoneNumber,
      shirt,
      pant,
      notes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('shop_owner_id', user.id)
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return { data: null, error: 'A customer with this phone number already exists.' };
    }
    return { data: null, error: error.message };
  }

  return { data, error: null };
}

export async function deleteCustomerMeasurement(
  id: string
): Promise<{ success: boolean; error: string | null }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'User not authenticated' };

  const { error } = await supabase
    .from('customer_measurements')
    .delete()
    .eq('id', id)
    .eq('shop_owner_id', user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}

export async function getAllCustomerMeasurements(): Promise<CustomerMeasurement[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('customer_measurements')
    .select('*')
    .eq('shop_owner_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching all customers:', error);
    return [];
  }

  return data || [];
}
