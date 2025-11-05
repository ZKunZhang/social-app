import bcrypt from 'bcryptjs';

// 生成管理员密码哈希
const password = 'admin123';
const salt = bcrypt.genSaltSync(10);
const hash = bcrypt.hashSync(password, salt);

console.log('Admin password hash:', hash);
console.log('\nDefault admin credentials:');
console.log('Username: admin');
console.log('Email: admin@social-app.com');
console.log('Password: admin123');
