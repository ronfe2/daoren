# K线道人 📈

> 修仙三十载，一眼辨吉凶

一个AI驱动的K线图分析H5应用，用户上传股票K线截图，获得风格化的道人点评。

## ✨ 特性

- 📱 移动端优先设计，完美适配手机
- 🎨 渐变紫色主题，神秘修仙风格
- 🤖 基于OpenRouter API调用视觉AI模型
- ⚡ 拖拽上传，即时分析
- 🔥 一键分享，适合病毒传播

## 🚀 快速开始

### 本地运行

1. **安装依赖**
```bash
npm install
```

2. **配置环境变量**

复制 `.env.example` 为 `.env`，填入你的OpenRouter API Key：

```bash
cp .env.example .env
```

编辑 `.env`：
```
OPENROUTER_API_KEY=sk-or-v1-your-key-here
APP_URL=http://localhost:3000
PORT=3000
```

3. **启动服务**
```bash
npm start
```

4. **访问应用**

打开浏览器访问 `http://localhost:3000`

### 部署到Render

1. **创建新Web Service**
   - 登录 [Render](https://render.com)
   - 点击 "New +" → "Web Service"
   - 连接你的GitHub仓库

2. **配置部署**
   - **Name**: `kline-daoren`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

3. **设置环境变量**

   在Render的Environment页面添加：
   - `OPENROUTER_API_KEY`: 你的OpenRouter API密钥
   - `APP_URL`: 你的Render应用URL（如 `https://kline-daoren.onrender.com`）

4. **部署**

   点击"Create Web Service"，Render会自动部署

## 📝 获取OpenRouter API Key

1. 访问 [OpenRouter](https://openrouter.ai/)
2. 注册/登录账号
3. 进入 [Keys页面](https://openrouter.ai/keys)
4. 创建新的API Key
5. 复制密钥到 `.env` 文件

## 🎯 使用方法

1. 打开应用
2. 上传K线截图（支持拖拽或点击上传）
3. 点击"让道人看一眼"
4. 等待AI分析（约3-10秒）
5. 查看道人点评
6. 分享结果到社群

## 🛠 技术栈

- **后端**: Node.js + Express
- **图片处理**: Multer
- **AI模型**: OpenRouter API (Google Gemini 2.0 Flash)
- **前端**: 原生HTML/CSS/JS（无框架，轻量快速）
- **部署**: Render

## 📱 截图预览

- 上传页面：渐变紫色背景 + 拖拽上传区域
- 加载动画：旋转spinner + "道人正在掐指一算..."
- 结果展示：判断、解释、评级、箴言四部分

## 🎨 评级系统

- **奈何桥 (-1)**: 红色渐变，危险信号
- **迷魂阵 (0)**: 橙色渐变，观望信号
- **藏龙局 (1)**: 绿色渐变，潜力信号
- **风雷动 (5)**: 金色渐变+呼吸动画，极品信号

## 📄 License

MIT

## 🙏 致谢

感谢OpenRouter提供的免费AI模型API
