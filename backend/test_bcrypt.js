const bcrypt = require('bcryptjs');

const password = 'Demo123!';
const hash = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

console.log('Testing bcrypt comparison:');
console.log('Password:', password);
console.log('Hash:', hash);

bcrypt.compare(password, hash).then(result => {
  console.log('Comparison result:', result);
}).catch(err => {
  console.error('Error:', err);
});

// Also test generating a new hash
bcrypt.hash(password, 10).then(newHash => {
  console.log('New hash for same password:', newHash);
  return bcrypt.compare(password, newHash);
}).then(result => {
  console.log('New hash comparison result:', result);
}).catch(err => {
  console.error('Error generating new hash:', err);
});