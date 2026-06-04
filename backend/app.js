const express = require('express');
const cors = require('cors');
require('dotenv').config();

const lettersRouter = require('./routes/letters');
const adminRouter = require('./routes/admin');
const { verifyTransporter } = require('./services/mailer');
const { startScheduler } = require('./services/scheduler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: '给未来的一封信 API 服务', version: '1.0.0' });
});

app.use('/api/letters', lettersRouter);
app.use('/api/admin', adminRouter);

app.use((err, req, res, next) => {
  console.error('未捕获错误:', err);
  res.status(500).json({ code: 500, message: '服务器内部错误' });
});

app.listen(PORT, async () => {
  console.log(`服务器已启动，监听端口: ${PORT}`);
  console.log(`API 地址: http://localhost:${PORT}/api`);

  const mailReady = await verifyTransporter();
  if (mailReady) {
    startScheduler();
  } else {
    console.log('[调度器] SMTP 未就绪，定时任务未启动。请检查 .env 中的邮箱配置');
  }
});

module.exports = app;