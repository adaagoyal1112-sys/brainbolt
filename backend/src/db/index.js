const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const questions = require('./seeds');

const pool = new Pool({
  host: process.env.DB_HOST || 'postgres',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'brainbolt',
  user: process.env.DB_USER || 'brainbolt',
  password: process.env.DB_PASSWORD || 'brainbolt123',
});

async function initializeDatabase() {
  try {
    // Run schema
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await pool.query(schema);
    console.log('✅ Database schema initialized');

    // Seed questions if empty
    const { rows } = await pool.query('SELECT COUNT(*) FROM questions');
    if (parseInt(rows[0].count) === 0) {
      console.log('🌱 Seeding questions...');
      for (const q of questions) {
        await pool.query(
          `INSERT INTO questions (difficulty, prompt, choices, correct_answer, tags)
           VALUES ($1, $2, $3, $4, $5)`,
          [q.difficulty, q.prompt, JSON.stringify(q.choices), q.correct_answer, q.tags]
        );
      }
      console.log(`✅ Seeded ${questions.length} questions`);
    } else {
      console.log(`ℹ️  Questions already seeded (${rows[0].count} total)`);
    }
  } catch (err) {
    console.error('❌ Database initialization error:', err.message);
    throw err;
  }
}

module.exports = { pool, initializeDatabase };
