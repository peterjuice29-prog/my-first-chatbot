import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { text, targetLanguage } = await request.json();

    if (!text || !targetLanguage) {
      return NextResponse.json(
        { error: '缺少必要參數：text 或 targetLanguage' },
        { status: 400 }
      );
    }

    // 語言代碼對應表
    const languageMap: { [key: string]: string } = {
      'en': 'English',
      'ja': 'Japanese',
      'fr': 'French',
      'ko': 'Korean',
      'de': 'German',
      'es': 'Spanish',
      'it': 'Italian',
      'pt': 'Portuguese',
      'ru': 'Russian',
      'ar': 'Arabic',
      'hi': 'Hindi',
      'th': 'Thai',
      'vi': 'Vietnamese',
      'nl': 'Dutch',
      'sv': 'Swedish',
      'no': 'Norwegian'
    };

    const targetLangName = languageMap[targetLanguage] || targetLanguage;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `你是一個專業的翻譯助手。請將用戶提供的文字翻譯成${targetLangName}。請只返回翻譯結果，不要添加任何額外的解釋或標點符號。`
        },
        {
          role: "user",
          content: text
        }
      ],
      max_tokens: 1000,
      temperature: 0.3,
    });

    const translatedText = completion.choices[0]?.message?.content || '翻譯失敗';

    return NextResponse.json({
      translatedText,
      originalText: text,
      targetLanguage: targetLangName,
      timestamp: new Date().toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).replace(/\//g, '-')
    });

  } catch (error) {
    console.error('Translation API error:', error);
    return NextResponse.json(
      { error: '翻譯服務暫時無法使用，請稍後再試' },
      { status: 500 }
    );
  }
}
