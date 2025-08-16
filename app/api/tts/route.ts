import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { text, language } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: '缺少必要參數：text' },
        { status: 400 }
      );
    }

    // 語言代碼對應到語音設定
    const voiceMap: { [key: string]: string } = {
      'en': 'alloy',
      'ja': 'nova',
      'fr': 'echo',
      'ko': 'nova',
      'de': 'alloy',
      'es': 'echo',
      'it': 'echo',
      'pt': 'echo',
      'ru': 'alloy',
      'ar': 'nova',
      'hi': 'nova',
      'th': 'nova',
      'vi': 'nova',
      'nl': 'alloy',
      'sv': 'alloy',
      'no': 'alloy'
    };

    const voice = voiceMap[language] || 'alloy';

    const mp3 = await openai.audio.speech.create({
      model: "tts-1",
      voice: voice as "alloy" | "echo" | "fable" | "onyx" | "nova" | "shimmer",
      input: text,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': buffer.length.toString(),
      },
    });

  } catch (error) {
    console.error('TTS API error:', error);
    return NextResponse.json(
      { error: '語音生成服務暫時無法使用，請稍後再試' },
      { status: 500 }
    );
  }
} 