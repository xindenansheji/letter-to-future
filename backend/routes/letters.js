const express = require('express');
const crypto = require('crypto');
const pool = require('../config/db');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { recipient_email, sender_name, content, send_at } = req.body;

    if (!recipient_email || !content || !send_at) {
      return res.status(400).json({
        code: 400,
        message: '请填写收件人邮箱、信件内容和计划发送时间'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipient_email)) {
      return res.status(400).json({
        code: 400,
        message: '邮箱格式不正确'
      });
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({
        code: 400,
        message: '信件内容不能为空'
      });
    }

    const sendAtDate = new Date(send_at);
    if (isNaN(sendAtDate.getTime())) {
      return res.status(400).json({
        code: 400,
        message: '计划发送时间格式不正确'
      });
    }

    const token = crypto.randomBytes(32).toString('hex');

    const [result] = await pool.execute(
      `INSERT INTO letters (recipient_email, sender_name, content, send_at, token)
       VALUES (?, ?, ?, ?, ?)`,
      [recipient_email, sender_name || null, content, sendAtDate, token]
    );

    res.status(201).json({
      code: 201,
      message: '信件已成功投递到未来',
      data: {
        id: result.insertId,
        token,
        letter_url: `/letter/${token}`
      }
    });
  } catch (err) {
    console.error('提交信件失败:', err);
    res.status(500).json({ code: 500, message: '服务器内部错误' });
  }
});

module.exports = router;