const bcrypt = require('bcryptjs');
const pool = require('./config/db');
require('dotenv').config();

async function seed() {
  try {
    console.log('开始初始化管理员账号...');

    const [existing] = await pool.execute(
      'SELECT id FROM admins WHERE username = ?',
      ['admin']
    );

    if (existing.length > 0) {
      console.log('管理员账号已存在，跳过创建');
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash('123456', 10);

    await pool.execute(
      'INSERT INTO admins (username, password_hash) VALUES (?, ?)',
      ['admin', passwordHash]
    );

    console.log('管理员账号创建成功！');
    console.log('用户名: admin');
    console.log('密码: 123456');

    process.exit(0);
  } catch (err) {
    console.error('初始化管理员账号失败:', err);
    process.exit(1);
  }
}

seed();