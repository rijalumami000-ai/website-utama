/**
 * Backend API Server untuk PostgreSQL
 * Simple Express server untuk bridge antara React dan PostgreSQL
 */

import express from 'express';
import cors from 'cors';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// PostgreSQL Connection Pool
const pool = new pg.Pool({
  host: process.env.VITE_DB_HOST || 'localhost',
  port: process.env.VITE_DB_PORT || 5432,
  database: process.env.VITE_DB_NAME || 'portal_alhamid',
  user: process.env.VITE_DB_USER || 'postgres',
  password: process.env.VITE_DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test connection
pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

// ============================================
// Helper Functions
// ============================================

/**
 * Build WHERE clause dari query filters
 */
function buildWhereClause(filters) {
  if (!filters || filters.length === 0) return { clause: '', values: [] };

  const conditions = [];
  const values = [];
  let paramIndex = 1;

  filters.forEach((filter) => {
    const { column, operator, value } = filter;

    switch (operator) {
      case 'eq':
        conditions.push(`${column} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
        break;
      case 'neq':
        conditions.push(`${column} != $${paramIndex}`);
        values.push(value);
        paramIndex++;
        break;
      case 'gt':
        conditions.push(`${column} > $${paramIndex}`);
        values.push(value);
        paramIndex++;
        break;
      case 'gte':
        conditions.push(`${column} >= $${paramIndex}`);
        values.push(value);
        paramIndex++;
        break;
      case 'lt':
        conditions.push(`${column} < $${paramIndex}`);
        values.push(value);
        paramIndex++;
        break;
      case 'lte':
        conditions.push(`${column} <= $${paramIndex}`);
        values.push(value);
        paramIndex++;
        break;
      case 'like':
        conditions.push(`${column} LIKE $${paramIndex}`);
        values.push(value);
        paramIndex++;
        break;
      case 'ilike':
        conditions.push(`${column} ILIKE $${paramIndex}`);
        values.push(value);
        paramIndex++;
        break;
      case 'in':
        conditions.push(`${column} = ANY($${paramIndex})`);
        values.push(value);
        paramIndex++;
        break;
      case 'is':
        if (value === null) {
          conditions.push(`${column} IS NULL`);
        } else {
          conditions.push(`${column} IS NOT NULL`);
        }
        break;
      default:
        break;
    }
  });

  return {
    clause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    values,
  };
}

/**
 * Build ORDER BY clause
 */
function buildOrderClause(order) {
  if (!order) return '';
  const direction = order.ascending ? 'ASC' : 'DESC';
  return `ORDER BY ${order.column} ${direction}`;
}

/**
 * Build LIMIT and OFFSET clause
 */
function buildLimitClause(limit, offset) {
  let clause = '';
  if (limit) clause += ` LIMIT ${limit}`;
  if (offset) clause += ` OFFSET ${offset}`;
  return clause;
}

// ============================================
// Routes: Health Check
// ============================================

app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'ok',
      database: 'connected',
      timestamp: result.rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message,
    });
  }
});

// ============================================
// Routes: Generic CRUD Operations
// ============================================

/**
 * GET: Select data from table
 * Query params: query (JSON string)
 */
app.get('/api/:table', async (req, res) => {
  const { table } = req.params;
  const query = JSON.parse(req.query.query || '{}');

  try {
    const { select, filters, order, limit, offset, single } = query;

    const whereClause = buildWhereClause(filters);
    const orderClause = buildOrderClause(order);
    const limitClause = buildLimitClause(limit, offset);

    const sql = `
      SELECT ${select || '*'} 
      FROM ${table} 
      ${whereClause.clause} 
      ${orderClause} 
      ${limitClause}
    `.trim();

    const result = await pool.query(sql, whereClause.values);

    if (single) {
      res.json({
        data: result.rows[0] || null,
        error: null,
      });
    } else {
      res.json({
        data: result.rows,
        count: result.rowCount,
        error: null,
      });
    }
  } catch (error) {
    console.error(`Error querying ${table}:`, error);
    res.status(500).json({
      data: null,
      error: {
        message: error.message,
        code: error.code,
      },
    });
  }
});

/**
 * POST: Insert data into table
 */
app.post('/api/:table', async (req, res) => {
  const { table } = req.params;
  const data = req.body;

  try {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');

    const sql = `
      INSERT INTO ${table} (${columns.join(', ')}) 
      VALUES (${placeholders}) 
      RETURNING *
    `;

    const result = await pool.query(sql, values);

    res.json({
      data: result.rows[0],
      error: null,
    });
  } catch (error) {
    console.error(`Error inserting into ${table}:`, error);
    res.status(500).json({
      data: null,
      error: {
        message: error.message,
        code: error.code,
      },
    });
  }
});

/**
 * PUT: Update data in table
 */
app.put('/api/:table', async (req, res) => {
  const { table } = req.params;
  const { data, query } = req.body;

  try {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const setClause = columns.map((col, i) => `${col} = $${i + 1}`).join(', ');

    const whereClause = buildWhereClause(query.filters);
    const whereValues = whereClause.values;

    const sql = `
      UPDATE ${table} 
      SET ${setClause} 
      ${whereClause.clause} 
      RETURNING *
    `;

    const allValues = [...values, ...whereValues];
    const result = await pool.query(sql, allValues);

    res.json({
      data: result.rows,
      count: result.rowCount,
      error: null,
    });
  } catch (error) {
    console.error(`Error updating ${table}:`, error);
    res.status(500).json({
      data: null,
      error: {
        message: error.message,
        code: error.code,
      },
    });
  }
});

/**
 * DELETE: Delete data from table
 */
app.delete('/api/:table', async (req, res) => {
  const { table } = req.params;
  const { query } = req.body;

  try {
    const whereClause = buildWhereClause(query.filters);

    const sql = `
      DELETE FROM ${table} 
      ${whereClause.clause} 
      RETURNING *
    `;

    const result = await pool.query(sql, whereClause.values);

    res.json({
      data: result.rows,
      count: result.rowCount,
      error: null,
    });
  } catch (error) {
    console.error(`Error deleting from ${table}:`, error);
    res.status(500).json({
      data: null,
      error: {
        message: error.message,
        code: error.code,
      },
    });
  }
});

// ============================================
// Routes: Authentication (Simple)
// ============================================

app.post('/api/auth/signin', async (req, res) => {
  const { email, password } = req.body;

  try {
    // TODO: Implement proper password hashing (bcrypt)
    const result = await pool.query(
      'SELECT * FROM admin_users WHERE email = $1 AND password_hash = $2',
      [email, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        data: null,
        error: { message: 'Invalid credentials' },
      });
    }

    const user = result.rows[0];
    delete user.password_hash;

    // Update last login
    await pool.query(
      'UPDATE admin_users SET last_login = NOW() WHERE id = $1',
      [user.id]
    );

    res.json({
      data: { user, session: { access_token: 'dummy_token' } },
      error: null,
    });
  } catch (error) {
    console.error('Error signing in:', error);
    res.status(500).json({
      data: null,
      error: { message: error.message },
    });
  }
});

app.post('/api/auth/signout', async (req, res) => {
  res.json({
    data: null,
    error: null,
  });
});

app.get('/api/auth/session', async (req, res) => {
  // TODO: Implement proper session management
  res.json({
    data: { session: null },
    error: null,
  });
});

// ============================================
// Routes: File Upload (Storage)
// ============================================

app.post('/api/storage/upload', async (req, res) => {
  // TODO: Implement file upload with multer
  res.json({
    data: { path: '/uploads/dummy.jpg' },
    error: null,
  });
});

app.get('/api/storage/public/:bucket/:path', async (req, res) => {
  // TODO: Implement file serving
  res.sendFile(req.params.path);
});

// ============================================
// Error Handler
// ============================================

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    data: null,
    error: {
      message: err.message || 'Internal server error',
    },
  });
});

// ============================================
// Start Server
// ============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🚀 Backend API Server Running        ║
║                                        ║
║   Port: ${PORT}                         ║
║   Database: ${process.env.VITE_DB_NAME || 'portal_alhamid'}              ║
║   Host: ${process.env.VITE_DB_HOST || 'localhost'}                   ║
║                                        ║
║   Health Check:                        ║
║   http://localhost:${PORT}/api/health    ║
╚════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  pool.end(() => {
    console.log('Database pool closed');
    process.exit(0);
  });
});
