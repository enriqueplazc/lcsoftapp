// src/api/clients.ts - API COMPLETA CON TIPOS DE CONTACTO
import { supabase } from "../lib/supabase";

export type Client = {
  id: number;
  name: string;
  logo_url: string | null;
  sector: string;
  blurb: string;
  details: string | null;
  url: string | null;
  gradient_class: string;
  order_index: number;
  is_active: boolean;
  
  // Campos de contacto
  contact_name: string | null;
  contact_position: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  
  // Pistas calculadas en la BD (columnas generadas). Son lo único del contacto
  // que puede leer un visitante anónimo; el contacto completo se pide a la
  // Edge Function reveal-contact tras pasar reCAPTCHA.
  has_contact?: boolean;
  contact_first_name?: string | null;
  contact_phone_hint?: string | null;
  contact_email_tld?: string | null;

  created_at: string;
  updated_at: string;
};

type GeneratedFields =
  | "has_contact"
  | "contact_first_name"
  | "contact_phone_hint"
  | "contact_email_tld";

export type ClientInput = Omit<Client, "id" | "created_at" | "updated_at" | GeneratedFields>;

/** Columnas que puede leer el público (sin el contacto completo). */
const PUBLIC_CLIENT_COLUMNS =
  "id, name, logo_url, sector, blurb, details, url, gradient_class, order_index, is_active, " +
  "contact_position, has_contact, contact_first_name, contact_phone_hint, contact_email_tld, " +
  "created_at, updated_at";

/**
 * Obtener todos los clientes activos (público)
 */
export async function getActiveClients() {
  const { data, error } = await supabase
    .from("clients")
    .select(PUBLIC_CLIENT_COLUMNS)
    .eq("is_active", true)
    .order("order_index", { ascending: true });

  if (error) throw error;
  return data as unknown as Client[];
}

/**
 * Obtener todos los clientes (admin)
 */
export async function getAllClients() {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("order_index", { ascending: true });

  if (error) throw error;
  return data as Client[];
}

/**
 * Obtener un cliente por ID
 */
export async function getClientById(id: number) {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data as Client;
}

/**
 * Crear nuevo cliente
 */
export async function createClient(client: ClientInput) {
  const { data, error } = await supabase
    .from("clients")
    .insert([client])
    .select()
    .single();

  if (error) throw error;
  return data as Client;
}

/**
 * Actualizar cliente
 */
export async function updateClient(id: number, updates: Partial<ClientInput>) {
  const { data, error } = await supabase
    .from("clients")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as Client;
}

/**
 * Eliminar cliente (soft delete: cambiar is_active a false)
 */
export async function deleteClient(id: number) {
  const { error } = await supabase
    .from("clients")
    .update({ is_active: false })
    .eq("id", id);

  if (error) throw error;
}

/**
 * Eliminar cliente permanentemente
 */
export async function permanentDeleteClient(id: number) {
  const { error } = await supabase
    .from("clients")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

/**
 * Reordenar clientes (actualizar order_index)
 */
export async function reorderClients(clientIds: number[]) {
  const results = await Promise.all(
    clientIds.map((id, index) =>
      supabase.from("clients").update({ order_index: index + 1 }).eq("id", id),
    ),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw failed.error;
}

/** Siguiente posición libre (para clientes nuevos: van al final). */
export async function getNextClientOrder() {
  const { data, error } = await supabase
    .from("clients")
    .select("order_index")
    .order("order_index", { ascending: false })
    .limit(1);
  if (error) throw error;
  return ((data?.[0]?.order_index as number | undefined) ?? 0) + 1;
}

/**
 * Subir logo de cliente (Supabase Storage)
 */
export async function uploadClientLogo(file: File, clientId: number) {
  const fileExt = file.name.split(".").pop();
  const fileName = `${clientId}-${Date.now()}.${fileExt}`;
  const filePath = `logos/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("clients")
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from("clients")
    .getPublicUrl(filePath);

  return data.publicUrl;
}