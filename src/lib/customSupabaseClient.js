/**
 * DEPRECATED: File ini sudah tidak digunakan
 * Gunakan src/lib/dbClient.js sebagai gantinya
 * 
 * dbClient mendukung:
 * - PostgreSQL lokal
 * - Supabase cloud
 * - Auto-switch berdasarkan VITE_DB_MODE
 */

import dbClient from './dbClient.js';

// Export untuk backward compatibility
export default dbClient;
export const supabase = dbClient;
export const customSupabaseClient = dbClient;
