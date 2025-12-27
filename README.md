# AI 对话助手

一个美观的 AI 对话界面，支持自定义 API 配置，使用 Supabase 存储配置和对话记录。

## 功能特性

- 🎨 现代化的 UI 设计
- ⚙️ 可配置的 API 地址、密钥和模型名称
- 💾 配置信息自动保存到 Supabase 数据库
- 💬 流畅的对话体验
- 📱 响应式设计，支持移动端

## 使用说明

### 1. 配置 Supabase

在 `app.js` 文件的开头，配置你的 Supabase 信息：

```javascript
const SUPABASE_URL = '你的 Project URL';
const SUPABASE_ANON_KEY = '你的 Publishable key';
```

### 2. 创建数据库表

在 Supabase 的 SQL Editor 中执行 `database.sql` 文件中的 SQL 语句，创建所需的表结构。

### 3. 首次使用

1. 打开 `index.html` 文件
2. 点击右上角的设置按钮（⚙️）
3. 填写以下信息：
   - **API 地址**：你的 API 服务地址（例如：`https://api.openai.com/v1/chat/completions`）
   - **API 密钥**：你的 API 密钥
   - **模型名称**：要使用的模型名称（例如：`gpt-3.5-turbo`、`glm-4`）
4. 点击"保存配置"按钮
5. 配置将保存到 Supabase 数据库中，之后不会再显示配置面板

### 4. 开始对话

配置完成后，就可以在输入框中输入消息，按 Enter 发送（Shift+Enter 换行）。

## 文件结构

```
front/
├── index.html      # 主页面
├── style.css       # 样式文件
├── app.js          # JavaScript 逻辑
├── database.sql    # 数据库表结构 SQL
└── README.md       # 说明文档
```

## 数据库表说明

### api_configs 表
存储用户的 API 配置信息：
- `api_url`: API 服务地址
- `api_key`: API 密钥
- `model_name`: 模型名称
- `created_at`: 创建时间
- `updated_at`: 更新时间

### conversations 表（可选）
存储对话历史记录：
- `user_message`: 用户消息
- `assistant_message`: AI 回复
- `created_at`: 创建时间

## 注意事项

1. **安全性**：API 密钥存储在数据库中，建议在生产环境中使用加密存储
2. **RLS 策略**：当前 SQL 中的 RLS 策略允许所有操作，生产环境应根据实际需求调整
3. **本地存储**：如果 Supabase 未配置或连接失败，配置会回退到浏览器本地存储

## 浏览器支持

支持所有现代浏览器（Chrome、Firefox、Safari、Edge 等）

