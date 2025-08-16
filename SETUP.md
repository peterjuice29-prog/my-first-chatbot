# OpenAI 聊天應用設置指南

## 環境變數配置

1. 在項目根目錄創建 `.env.local` 文件
2. 添加以下內容：

```
OPENAI_API_KEY=your_openai_api_key_here
```

## 獲取 OpenAI API 密鑰

1. 訪問 [OpenAI Platform](https://platform.openai.com/)
2. 登入或註冊帳戶
3. 前往 API Keys 頁面
4. 創建新的 API 密鑰
5. 複製密鑰並貼到 `.env.local` 文件中

## 運行應用

```bash
npm run dev
```

應用將在 http://localhost:3000 運行

## 功能說明

- 用戶可以輸入文字與 AI 對話
- AI 回應會即時顯示在對話記錄中
- 支援載入狀態指示器
- 錯誤處理機制 