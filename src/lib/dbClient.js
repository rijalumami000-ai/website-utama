/**
 * Database Client - Unified interface untuk Supabase dan PostgreSQL
 * Otomatis switch berdasarkan VITE_DB_MODE
 */

import { createClient } from '@supabase/supabase-js';

const DB_MODE = import.meta.env.VITE_DB_MODE || 'supabase';

// Supabase Client (Cloud atau Local)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://orbcxitcvyygavtnbqjk.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9yYmN4aXRjdnl5Z2F2dG5icWprIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxODc1NTksImV4cCI6MjA4NDc2MzU1OX0.WX2oGFrXCko5U2dhTCHxhmZHe3avIX1kHU4WH5cEPi0';

const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// PostgreSQL Client (untuk mode postgres)
class PostgresClient {
  constructor() {
    this.baseUrl = `http://localhost:3001/api`; // Backend API endpoint
    console.log('🐘 PostgreSQL mode enabled');
  }

  // Implementasi Supabase-like API
  from(table) {
    return new PostgresQueryBuilder(table, this.baseUrl);
  }

  auth = {
    signIn: async (credentials) => {
      const response = await fetch(`${this.baseUrl}/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      return await response.json();
    },
    signUp: async (credentials) => {
      const response = await fetch(`${this.baseUrl}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      return await response.json();
    },
    signOut: async () => {
      const response = await fetch(`${this.baseUrl}/auth/signout`, {
        method: 'POST',
      });
      return await response.json();
    },
    getSession: async () => {
      const response = await fetch(`${this.baseUrl}/auth/session`);
      return await response.json();
    },
  };

  storage = {
    from: (bucket) => ({
      upload: async (path, file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('path', path);
        formData.append('bucket', bucket);
        
        const response = await fetch(`${this.baseUrl}/storage/upload`, {
          method: 'POST',
          body: formData,
        });
        return await response.json();
      },
      getPublicUrl: (path) => {
        return {
          data: { publicUrl: `${this.baseUrl}/storage/public/${bucket}/${path}` }
        };
      },
    }),
  };
}

class PostgresQueryBuilder {
  constructor(table, baseUrl) {
    this.table = table;
    this.baseUrl = baseUrl;
    this.query = {
      select: '*',
      filters: [],
      order: null,
      limit: null,
      offset: null,
      single: false,
    };
  }

  select(columns = '*') {
    this.query.select = columns;
    return this;
  }

  eq(column, value) {
    this.query.filters.push({ column, operator: 'eq', value });
    return this;
  }

  neq(column, value) {
    this.query.filters.push({ column, operator: 'neq', value });
    return this;
  }

  gt(column, value) {
    this.query.filters.push({ column, operator: 'gt', value });
    return this;
  }

  gte(column, value) {
    this.query.filters.push({ column, operator: 'gte', value });
    return this;
  }

  lt(column, value) {
    this.query.filters.push({ column, operator: 'lt', value });
    return this;
  }

  lte(column, value) {
    this.query.filters.push({ column, operator: 'lte', value });
    return this;
  }

  like(column, pattern) {
    this.query.filters.push({ column, operator: 'like', value: pattern });
    return this;
  }

  ilike(column, pattern) {
    this.query.filters.push({ column, operator: 'ilike', value: pattern });
    return this;
  }

  in(column, values) {
    this.query.filters.push({ column, operator: 'in', value: values });
    return this;
  }

  is(column, value) {
    this.query.filters.push({ column, operator: 'is', value });
    return this;
  }

  order(column, options = {}) {
    this.query.order = { column, ascending: options.ascending !== false };
    return this;
  }

  limit(count) {
    this.query.limit = count;
    return this;
  }

  range(from, to) {
    this.query.offset = from;
    this.query.limit = to - from + 1;
    return this;
  }

  single() {
    this.query.single = true;
    return this;
  }

  async insert(data) {
    const response = await fetch(`${this.baseUrl}/${this.table}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await response.json();
  }

  async update(data) {
    const response = await fetch(`${this.baseUrl}/${this.table}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data, query: this.query }),
    });
    return await response.json();
  }

  async delete() {
    const response = await fetch(`${this.baseUrl}/${this.table}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: this.query }),
    });
    return await response.json();
  }

  async then(resolve, reject) {
    try {
      const params = new URLSearchParams({
        query: JSON.stringify(this.query),
      });
      
      const response = await fetch(`${this.baseUrl}/${this.table}?${params}`);
      const result = await response.json();
      
      resolve(result);
    } catch (error) {
      reject(error);
    }
  }
}

// Export client berdasarkan mode
const dbClient = DB_MODE === 'postgres' ? new PostgresClient() : supabaseClient;

export default dbClient;

// Export untuk backward compatibility
export const customSupabaseClient = dbClient;
