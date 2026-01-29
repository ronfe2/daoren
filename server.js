const express = require('express');
const multer = require('multer');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 配置文件上传
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('只支持 JPG, PNG, WEBP 格式的图片'));
    }
  }
});

// 读取prompt
let SYSTEM_PROMPT = '';
(async () => {
  try {
    SYSTEM_PROMPT = await fs.readFile(path.join(__dirname, 'prompt.txt'), 'utf-8');
    console.log('✅ Prompt loaded successfully');
  } catch (error) {
    console.error('❌ Failed to load prompt.txt:', error.message);
  }
})();

// API路由：分析K线图
app.post('/api/analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '请上传图片' });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({ error: '服务配置错误：缺少API密钥' });
    }

    // 将图片转为base64
    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    console.log('📸 Analyzing image...');

    // 调用OpenRouter API
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: process.env.MODEL_ID || 'google/gemini-2.0-flash-thinking-exp-1219', // 从环境变量读取模型
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: SYSTEM_PROMPT + '\n\n请分析这张K线图，严格按照JSON格式输出。'
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`
                }
              }
            ]
          }
        ],
        temperature: 0.9,
        max_tokens: 1000
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
          'X-Title': 'KLine-Daoren'
        },
        timeout: 60000
      }
    );

    const content = response.data.choices[0].message.content;
    console.log('🤖 AI Response:', content);

    // 提取JSON（处理markdown代码块）
    let jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
    if (!jsonMatch) {
      jsonMatch = content.match(/\{[\s\S]*\}/);
    }

    if (!jsonMatch) {
      return res.status(500).json({ error: '道人正在闭关修炼，请稍后再试' });
    }

    const result = JSON.parse(jsonMatch[0].replace(/```json|```/g, '').trim());

    console.log('✅ Analysis complete');
    res.json(result);

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);

    if (error.response?.status === 429) {
      return res.status(429).json({ error: '道人算累了，休息片刻再来' });
    }

    if (error.response?.status === 401) {
      return res.status(500).json({ error: 'API密钥无效' });
    }

    res.status(500).json({
      error: '道人走火入魔，请稍后再试',
      details: error.message
    });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', prompt_loaded: !!SYSTEM_PROMPT });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 K线道人服务启动成功`);
  console.log(`   本地访问: http://localhost:${PORT}`);
  console.log(`   局域网访问: http://[你的IP]:${PORT}`);
  console.log(`   (请将 [你的IP] 替换为实际IP地址)`);
});
