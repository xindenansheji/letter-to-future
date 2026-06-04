const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { authMiddleware, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ code: 400, message: '请输入用户名和密码' });
    }

    const [rows] = await pool.execute(
      'SELECT id, username, password_hash FROM admins WHERE username = ?',
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ code: 401, message: '用户名或密码错误' });
    }

    const admin = rows[0];
    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ code: 401, message: '用户名或密码错误' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        username: admin.username
      }
    });
  } catch (err) {
    console.error('管理员登录失败:', err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

router.get('/letters', authMiddleware, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 20;
    const offset = (page - 1) * pageSize;

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM letters WHERE is_deleted = 0'
    );
    const total = countResult[0].total;

    const [rows] = await pool.query(
      `SELECT id, recipient_email, sender_name, 
              LEFT(content, 200) as content_preview,
              send_at, created_at, is_sent, sent_at, token
       FROM letters 
       WHERE is_deleted = 0 
       ORDER BY created_at DESC 
       LIMIT ?, ?`,
      [offset, pageSize]
    );

    res.json({
      code: 200,
      data: {
        list: rows,
        pagination: {
          page,
          pageSize,
          total,
          totalPages: Math.ceil(total / pageSize)
        }
      }
    });
  } catch (err) {
    console.error('获取信件列表失败:', err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

router.get('/letters/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.execute(
      `SELECT id, recipient_email, sender_name, content, 
              send_at, created_at, is_sent, sent_at, token
       FROM letters 
       WHERE id = ? AND is_deleted = 0`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ code: 404, message: '信件不存在' });
    }

    res.json({ code: 200, data: rows[0] });
  } catch (err) {
    console.error('获取信件详情失败:', err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

router.delete('/letters/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'UPDATE letters SET is_deleted = 1 WHERE id = ? AND is_deleted = 0',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ code: 404, message: '信件不存在或已被删除' });
    }

    res.json({ code: 200, message: '信件已删除' });
  } catch (err) {
    console.error('删除信件失败:', err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

module.exports = router;