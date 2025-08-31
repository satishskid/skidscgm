const bcrypt = require('bcryptjs');

// The hash from the database
const storedHash = '$2b$10$rOvHPxfzO8.Gd8qY9YxJ4.8kQJ5J5J5J5J5J5J5J5J5J5J5J5J5J5O';

// Test different passwords
const passwords = ['admin123', 'Demo123!', 'password', 'admin', 'cgm123'];

passwords.forEach(async (password) => {
  try {
    const isValid = await bcrypt.compare(password, storedHash);
    console.log(`Password '${password}': ${isValid ? 'VALID' : 'INVALID'}`);
  } catch (error) {
    console.log(`Password '${password}': ERROR - ${error.message}`);
  }
});

// Also test generating a new hash for 'admin123'
console.log('\nGenerating new hash for admin123:');
bcrypt.hash('admin123', 10).then(hash => {
  console.log('New hash:', hash);
  return bcrypt.compare('admin123', hash);
}).then(isValid => {
  console.log('New hash validation:', isValid);
});