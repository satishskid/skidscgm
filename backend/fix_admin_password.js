const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

// Database connection
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'child_growth_monitor',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 5432,
});

async function fixAdminPassword() {
  try {
    // Generate proper hash for 'admin123'
    const password = 'admin123';
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    console.log('Generated hash:', hashedPassword);
    
    // Update the admin user's password
    const result = await pool.query(
      'UPDATE users SET password = $1 WHERE email = $2',
      [hashedPassword, 'admin@cgm.com']
    );
    
    console.log('Password updated successfully. Rows affected:', result.rowCount);
    
    // Verify the update
    const verifyResult = await pool.query(
      'SELECT email, password FROM users WHERE email = $1',
      ['admin@cgm.com']
    );
    
    if (verifyResult.rows.length > 0) {
      const storedHash = verifyResult.rows[0].password;
      const isValid = await bcrypt.compare(password, storedHash);
      console.log('Password verification:', isValid ? 'SUCCESS' : 'FAILED');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await pool.end();
  }
}

fixAdminPassword();