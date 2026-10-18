import bcrypt from 'bcryptjs';

const password = process.argv[2] || 'CyberGuard';
const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error('Error generating hash:', err);
    process.exit(1);
  }
  console.log('================================================================');
  console.log(`🛡️  CYBERGUARD SECURE ADMIN HASH GENERATOR`);
  console.log('================================================================');
  console.log(`Password input : ${password}`);
  console.log(`Bcrypt Hash    : ${hash}`);
  console.log('----------------------------------------------------------------');
  console.log(`Add this line to your backend/.env file:`);
  console.log(`ADMIN_PASSWORD_HASH=${hash}`);
  console.log('================================================================');
});
