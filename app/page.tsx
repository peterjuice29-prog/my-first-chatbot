'use client';

import { useState } from 'react';
import axios from 'axios';

interface Message {
  text: string;
  timestamp: string;
  isUser: boolean;
  translatedText?: string;
  translatedLanguage?: string;
}

export default function Home() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      text: '你好，有需要幫助的嗎?',
      timestamp: new Date().toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).replace(/\//g, '-'),
      isUser: false
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [translatingMessages, setTranslatingMessages] = useState<Set<number>>(new Set());
  const [playingAudio, setPlayingAudio] = useState<Set<number>>(new Set());

  // 語言選項
  const languages = [
    { code: 'en', name: '英文' },
    { code: 'ja', name: '日文' },
    { code: 'fr', name: '法文' },
    { code: 'ko', name: '韓文' },
    { code: 'de', name: '德文' },
    { code: 'es', name: '西班牙文' },
    { code: 'it', name: '義大利文' },
    { code: 'pt', name: '葡萄牙文' },
    { code: 'ru', name: '俄文' },
    { code: 'ar', name: '阿拉伯文' },
    { code: 'hi', name: '印地文' },
    { code: 'th', name: '泰文' },
    { code: 'vi', name: '越南文' },
    { code: 'nl', name: '荷蘭文' },
    { code: 'sv', name: '瑞典文' },
    { code: 'no', name: '挪威文' }
  ];

  const handleSubmit = async () => {
    if (inputText.trim() && !isLoading) {
      const userMessage: Message = {
        text: inputText,
        timestamp: new Date().toLocaleString('zh-TW', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        }).replace(/\//g, '-'),
        isUser: true
      };
      
      setMessages(prev => [...prev, userMessage]);
      setInputText('');
      setIsLoading(true);

      try {
        const response = await axios.post('/api/chatgpt', {
          message: inputText
        });

        const aiMessage: Message = {
          text: response.data.reply,
          timestamp: response.data.timestamp,
          isUser: false
        };

        setMessages(prev => [...prev, aiMessage]);
      } catch (error) {
        console.error('Error calling OpenAI API:', error);
        const errorMessage: Message = {
          text: '抱歉，我現在無法回應，請稍後再試。',
          timestamp: new Date().toLocaleString('zh-TW', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          }).replace(/\//g, '-'),
          isUser: false
        };
        setMessages(prev => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSubmit();
    }
  };

  const handleLanguageChange = async (messageIndex: number, languageCode: string) => {
    if (!languageCode) return;
    
    const actualIndex = messageIndex + 1; // 因為我們跳過了第一條訊息
    const message = messages[actualIndex];
    
    if (!message || message.isUser) return;

    // 設置翻譯中狀態
    setTranslatingMessages(prev => new Set(prev).add(actualIndex));

    try {
      const response = await axios.post('/api/lang', {
        text: message.text,
        targetLanguage: languageCode
      });

      // 更新訊息，添加翻譯結果
      setMessages(prev => prev.map((msg, index) => 
        index === actualIndex 
          ? { 
              ...msg, 
              translatedText: response.data.translatedText,
              translatedLanguage: response.data.targetLanguage
            }
          : msg
      ));

    } catch (error) {
      console.error('Translation error:', error);
      // 可以添加錯誤處理，比如顯示錯誤訊息
    } finally {
      // 清除翻譯中狀態
      setTranslatingMessages(prev => {
        const newSet = new Set(prev);
        newSet.delete(actualIndex);
        return newSet;
      });
    }
  };

  const handlePlayAudio = async (messageIndex: number, text: string, languageCode: string) => {
    const actualIndex = messageIndex + 1;
    
    // 設置播放中狀態
    setPlayingAudio(prev => new Set(prev).add(actualIndex));

    try {
      const response = await axios.post('/api/tts', {
        text: text,
        language: languageCode
      }, {
        responseType: 'blob'
      });

      // 創建音頻URL並播放
      const audioBlob = new Blob([response.data], { type: 'audio/mpeg' });
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setPlayingAudio(prev => {
          const newSet = new Set(prev);
          newSet.delete(actualIndex);
          return newSet;
        });
      };

      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        setPlayingAudio(prev => {
          const newSet = new Set(prev);
          newSet.delete(actualIndex);
          return newSet;
        });
      };

      await audio.play();

    } catch (error) {
      console.error('Audio playback error:', error);
      setPlayingAudio(prev => {
        const newSet = new Set(prev);
        newSet.delete(actualIndex);
        return newSet;
      });
    }
  };

  // 獲取語言代碼的函數
  const getLanguageCode = (languageName: string): string => {
    const language = languages.find(lang => lang.name === languageName);
    return language ? language.code : 'en';
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex flex-col items-center justify-start pt-20 px-4">
      <div className="w-full max-w-4xl">
        {/* 輸入區域 */}
        <div className="flex gap-3 mb-6">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isLoading ? "AI正在思考中..." : "請輸入文字..."}
            disabled={isLoading}
            className="flex-1 px-6 py-4 text-lg bg-white/80 backdrop-blur-sm border border-white/20 rounded-2xl shadow-lg focus:outline-none focus:ring-4 focus:ring-indigo-300/50 focus:border-indigo-400 transition-all duration-300 placeholder-gray-400 disabled:opacity-50"
          />
          <button
            onClick={handleSubmit}
            disabled={isLoading || !inputText.trim()}
            className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-yellow-500 text-black font-semibold rounded-2xl shadow-lg hover:from-yellow-500 hover:to-yellow-600 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-yellow-300/50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "處理中..." : "送出"}
          </button>
        </div>

        {/* 問候語 */}
        <div className="w-3/4 mx-auto mb-6">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-gray-800">你好，有需要幫助的嗎?</h2>
          </div>
        </div>

        {/* 對話紀錄 */}
        <div className="w-3/4 mx-auto space-y-4">
          {messages.slice(1).map((message, index) => (
            <div
              key={index}
              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-xs ${message.isUser ? 'text-right' : 'text-left'}`}>
                <div className={`px-4 py-3 rounded-2xl shadow-md ${
                  message.isUser 
                    ? 'bg-pink-100 text-gray-800 rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl' 
                    : 'bg-white text-gray-800 rounded-tl-2xl rounded-tr-2xl rounded-br-2xl'
                }`}>
                  {message.text}
                </div>
                
                {/* 翻譯結果顯示 */}
                {!message.isUser && message.translatedText && (
                  <div className="mt-2 px-4 py-3 rounded-2xl shadow-md bg-blue-50 text-gray-800 border-l-4 border-blue-400">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-xs text-blue-600">
                        翻譯成 {message.translatedLanguage}:
                      </div>
                      <button
                        onClick={() => handlePlayAudio(index, message.translatedText!, getLanguageCode(message.translatedLanguage!))}
                        disabled={playingAudio.has(index + 1)}
                        className="flex items-center justify-center w-6 h-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="播放語音"
                      >
                        {playingAudio.has(index + 1) ? (
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                        ) : (
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    </div>
                    <div className="text-sm">
                      {message.translatedText}
                    </div>
                  </div>
                )}
                
                <div className={`text-sm text-gray-600 mt-1 ${message.isUser ? 'text-right' : 'text-left'}`}>
                  {message.timestamp}
                </div>
                
                {/* AI訊息的語言選擇下拉選單 */}
                {!message.isUser && (
                  <div className="mt-2">
                    <select
                      onChange={(e) => handleLanguageChange(index, e.target.value)}
                      defaultValue=""
                      disabled={translatingMessages.has(index + 1)}
                      className="w-full px-3 py-2 text-sm bg-white/90 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="" disabled>
                        {translatingMessages.has(index + 1) ? "翻譯中..." : "選擇翻譯語言"}
                      </option>
                      {languages.map((language) => (
                        <option key={language.code} value={language.code}>
                          {language.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {/* 載入指示器 */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-xs text-left">
                <div className="px-4 py-3 rounded-2xl shadow-md bg-white text-gray-800 rounded-tl-2xl rounded-tr-2xl rounded-br-2xl">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                    <span className="text-sm text-gray-500">AI正在思考...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
