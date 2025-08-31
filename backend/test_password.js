const bcrypt = require('bcryptjs');

const password = 'Demo123!';
const hash = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

console.log('Testing password:', password);
console.log('Against hash:', hash);

bcrypt.compare(password, hash).then(result => {
  console.log('Password match result:', result);
  
  // Also test generating a new hash
  bcrypt.hash(password, 10).then(newHash => {
    console.log('New hash for Demo123!:', newHash);
    process.exit(0);
  });
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});