import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { formatPrice, getPlanConfig } from '@/lib/calculator-utils';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const calculatorId = String(body.calculatorId || '');
    const totalPrice = Number(body.totalPrice || 0);
    const details = (body.details && typeof body.details === 'object' ? body.details : {}) as Record<
      string,
      string
    >;
    const lang = body.lang === 'kz' ? 'kz' : 'ru';

    if (!calculatorId) {
      return NextResponse.json({ ok: false, error: 'Missing calculatorId' }, { status: 400 });
    }

    const supabase = await createClient();

    // 1. Сохраняем заявку в таблицу leads
    const { error: insertError } = await supabase.from('leads').insert({
      calculator_id: calculatorId,
      total_price: totalPrice,
      details,
      lang,
    });

    if (insertError) {
      return NextResponse.json({ ok: false, error: insertError.message }, { status: 400 });
    }

    // 2. Получаем настройки калькулятора и тариф владельца
    const { data: calc } = await supabase
      .from('calculators')
      .select('title_ru, slug, currency, telegram_chat_id, profiles(plan)')
      .eq('id', calculatorId)
      .eq('is_published', true)
      .single();

    const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const chatId = calc?.telegram_chat_id?.trim();
    const profileRaw = Array.isArray(calc?.profiles) ? calc?.profiles[0] : calc?.profiles;
    const ownerPlan = (profileRaw as { plan?: string } | null)?.plan || 'free';
    const planCfg = getPlanConfig(ownerPlan);

    let telegramSent = false;

    if (botToken && chatId && planCfg.telegramEnabled) {
      const detailLines = Object.entries(details)
        .map(([k, v]) => `• <b>${escapeHtml(k)}:</b> ${escapeHtml(String(v))}`)
        .join('\n');

      const text = [
        `🔥 <b>Новая заявка с Esep.kz</b>`,
        `📌 Калькулятор: <b>${escapeHtml(calc?.title_ru || 'Без названия')}</b>`,
        ``,
        detailLines,
        ``,
        `💰 <b>Итого: ${escapeHtml(formatPrice(totalPrice, calc?.currency || '₸'))}</b>`,
        `🌐 Язык клиента: ${lang.toUpperCase()}`,
      ].join('\n');

      const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
        }),
      });

      telegramSent = tgRes.ok;
    }

    return NextResponse.json({ ok: true, telegramSent });
  } catch {
    return NextResponse.json({ ok: false, error: 'Server error' }, { status: 500 });
  }
}
