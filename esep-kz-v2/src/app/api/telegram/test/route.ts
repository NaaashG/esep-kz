import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: false, error: 'Необходима авторизация' }, { status: 401 });
    }

    const body = await request.json();
    const chatId = String(body.chatId || '').trim();
    const title = String(body.title || 'Калькулятор').trim();

    if (!chatId) {
      return NextResponse.json({ ok: false, error: 'Укажите Telegram Chat ID' }, { status: 400 });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    if (!botToken) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Не задан TELEGRAM_BOT_TOKEN в файле .env.local (или в настройках Vercel). Получите токен у @BotFather.',
        },
        { status: 400 }
      );
    }

    const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: `✅ <b>Тест пройден!</b>\nУведомления для калькулятора «${title}» успешно подключены к Esep.kz.`,
        parse_mode: 'HTML',
      }),
    });

    const tgData = await tgRes.json();
    if (!tgRes.ok || !tgData.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: `Telegram отклонил отправку (${tgData.description || 'проверьте Chat ID и нажмите /start в боте'}).`,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'Ошибка соединения с Telegram' }, { status: 500 });
  }
}
