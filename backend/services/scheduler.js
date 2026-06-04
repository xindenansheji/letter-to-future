const cron = require('node-cron');
const pool = require('../config/db');
const { sendLetter } = require('./mailer');

async function processPendingLetters() {
  try {
    const [rows] = await pool.execute(
      `SELECT id, recipient_email, sender_name, content, send_at, created_at, token
       FROM letters
       WHERE is_deleted = 0 AND is_sent = 0 AND send_at <= NOW()
       ORDER BY send_at ASC
       LIMIT 10`
    );

    if (rows.length === 0) return;

    console.log(`[调度器] 发现 ${rows.length} 封待发送信件`);

    for (const letter of rows) {
      const success = await sendLetter(letter);
      if (success) {
        await pool.execute(
          'UPDATE letters SET is_sent = 1, sent_at = NOW() WHERE id = ?',
          [letter.id]
        );
        console.log(`[调度器] 信件 #${letter.id} 已标记为已发送`);
      }
    }
  } catch (err) {
    console.error('[调度器] 处理信件时出错:', err.message);
  }
}

function startScheduler() {
  console.log('[调度器] 定时任务已启动（每分钟检查一次待发送信件）');

  cron.schedule('* * * * *', () => {
    processPendingLetters();
  });
}

module.exports = { startScheduler, processPendingLetters };