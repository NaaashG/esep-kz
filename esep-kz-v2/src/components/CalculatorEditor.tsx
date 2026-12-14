'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Plus, Trash2, ExternalLink, Send, Crown } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { CalcField, CalculatorRecord, getPlanConfig } from '@/lib/calculator-utils';
import PublicCalculator from './PublicCalculator';

interface CalculatorEditorProps {
  initialCalc: CalculatorRecord;
  plan: string;
}

const ACCENT_COLORS = ['#10b981', '#2563eb', '#f59e0b', '#e11d48', '#7c3aed', '#0f172a'];

export default function CalculatorEditor({ initialCalc, plan }: CalculatorEditorProps) {
  const [calc, setCalc] = useState<CalculatorRecord>(initialCalc);
  const [saving, setSaving] = useState(false);
  const [testingTg, setTestingTg] = useState(false);
  const [tgFeedback, setTgFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const planConfig = getPlanConfig(plan);

  function updateField(index: number, patch: Partial<CalcField>) {
    setCalc((prev) => {
      const nextFields = [...prev.fields];
      nextFields[index] = { ...nextFields[index], ...patch };
      return { ...prev, fields: nextFields };
    });
  }

  function removeField(index: number) {
    setCalc((prev) => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index),
    }));
  }

  function addField(type: CalcField['type']) {
    const id = `f_${Math.random().toString(36).slice(2, 6)}`;
    let newField: CalcField;

    if (type === 'range') {
      newField = {
        id,
        type: 'range',
        label_ru: 'Количество',
        label_kz: 'Саны',
        unit_ru: 'шт',
        unit_kz: 'дана',
        min: 1,
        max: 20,
        step: 1,
        defaultValue: 5,
      };
    } else if (type === 'select') {
      newField = {
        id,
        type: 'select',
        label_ru: 'Выбор варианта',
        label_kz: 'Нұсқаны таңдау',
        options: [
          { label_ru: 'Базовый', label_kz: 'Базалық', value: 10000 },
          { label_ru: 'Стандарт', label_kz: 'Стандарт', value: 20000 },
        ],
        defaultValue: 10000,
      };
    } else {
      newField = {
        id,
        type: 'checkbox',
        label_ru: 'Доп. услуга (+15 000 ₸)',
        label_kz: 'Қосымша қызмет (+15 000 ₸)',
        value: 15000,
        defaultValue: false,
      };
    }

    setCalc((prev) => ({
      ...prev,
      fields: [...prev.fields, newField],
      formula: prev.formula ? `${prev.formula} + ${id}` : id,
    }));
  }

  async function handleTestTelegram() {
    setTestingTg(true);
    setTgFeedback(null);
    try {
      const res = await fetch('/api/telegram/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: calc.telegram_chat_id || '',
          title: calc.title_ru,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setTgFeedback({ ok: true, text: 'Тестовое сообщение отправлено в Telegram!' });
      } else {
        setTgFeedback({ ok: false, text: data.error || 'Не удалось отправить сообщение' });
      }
    } catch {
      setTgFeedback({ ok: false, text: 'Ошибка сети при проверке Telegram' });
    } finally {
      setTestingTg(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);

    const cleanSlug = calc.slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]/g, '-');

    if (!cleanSlug) {
      setErrorMsg('Укажите корректную ссылку (латинские буквы и цифры).');
      setSaving(false);
      return;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from('calculators')
      .update({
        slug: cleanSlug,
        title_ru: calc.title_ru,
        title_kz: calc.title_kz,
        subtitle_ru: calc.subtitle_ru,
        subtitle_kz: calc.subtitle_kz,
        currency: calc.currency,
        accent_color: calc.accent_color,
        whatsapp_phone: calc.whatsapp_phone.replace(/\D/g, ''),
        telegram_chat_id: (calc.telegram_chat_id || '').trim() || null,
        fields: calc.fields,
        formula: calc.formula,
        is_published: calc.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq('id', calc.id);

    setSaving(false);

    if (error) {
      setErrorMsg(
        error.code === '23505'
          ? 'Такой адрес ссылки (slug) уже занят. Выберите другой.'
          : error.message
      );
      return;
    }

    setCalc((prev) => ({ ...prev, slug: cleanSlug }));
    setStatusMsg('Сохранено!');
    router.refresh();
    setTimeout(() => setStatusMsg(null), 2500);
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Верхняя панель */}
      <header className="bg-white border-b border-slate-200 px-5 h-16 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Кабинет
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-bold text-slate-900 truncate max-w-[180px] sm:max-w-xs">
            {calc.title_ru}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {statusMsg && (
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              {statusMsg}
            </span>
          )}
          <Link
            href={`/c/${calc.slug}`}
            target="_blank"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Открыть ссылку
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Сохраняем...' : 'Сохранить'}
          </button>
        </div>
      </header>

      {errorMsg && (
        <div className="max-w-6xl mx-auto w-full px-5 pt-4">
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
            {errorMsg}
          </div>
        </div>
      )}

      {/* Основная сетка */}
      <div className="max-w-6xl mx-auto w-full p-5 grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Основные настройки */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h2 className="font-bold text-slate-900">1. Основные настройки</h2>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Заголовок (РУС)
                </label>
                <input
                  value={calc.title_ru}
                  onChange={(e) => setCalc({ ...calc, title_ru: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Заголовок (ҚАЗ)
                </label>
                <input
                  value={calc.title_kz}
                  onChange={(e) => setCalc({ ...calc, title_kz: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Подзаголовок (РУС)
                </label>
                <input
                  value={calc.subtitle_ru}
                  onChange={(e) => setCalc({ ...calc, subtitle_ru: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Подзаголовок (ҚАЗ)
                </label>
                <input
                  value={calc.subtitle_kz}
                  onChange={(e) => setCalc({ ...calc, subtitle_kz: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  WhatsApp (без +)
                </label>
                <input
                  value={calc.whatsapp_phone}
                  onChange={(e) => setCalc({ ...calc, whatsapp_phone: e.target.value })}
                  placeholder="77001234567"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Адрес ссылки (/c/...)
                </label>
                <input
                  value={calc.slug}
                  onChange={(e) => setCalc({ ...calc, slug: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Валюта</label>
                <select
                  value={calc.currency}
                  onChange={(e) => setCalc({ ...calc, currency: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white"
                >
                  <option value="₸">₸ (Тенге)</option>
                  <option value="₽">₽ (Рубль)</option>
                  <option value="$">$ (Доллар)</option>
                </select>
              </div>
            </div>

            {/* Telegram уведомления */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5 text-sky-600" />
                  Telegram Chat ID (дублирование заявок в ТГ)
                </label>
                {!planConfig.telegramEnabled && (
                  <Link
                    href="/dashboard/billing"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 hover:bg-amber-200"
                  >
                    <Crown className="w-3 h-3" /> Тариф PRO
                  </Link>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  value={calc.telegram_chat_id || ''}
                  onChange={(e) => setCalc({ ...calc, telegram_chat_id: e.target.value })}
                  placeholder="Например: 123456789"
                  className="flex-1 px-3 py-2 text-sm font-mono rounded-xl border border-slate-300"
                />
                <button
                  type="button"
                  disabled={testingTg}
                  onClick={handleTestTelegram}
                  className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 transition disabled:opacity-50"
                >
                  {testingTg ? 'Отправка...' : 'Тест в ТГ'}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Узнайте свой ID у бота <b>@userinfobot</b> в Telegram и нажмите <b>/start</b> в вашем
                боте.{' '}
                {!planConfig.telegramEnabled &&
                  'Автоматическая отправка заявок в Telegram включится после перехода на PRO.'}
              </p>

              {tgFeedback && (
                <p
                  className={`text-xs mt-2 p-2.5 rounded-lg ${
                    tgFeedback.ok
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {tgFeedback.text}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Цвет акцента
              </label>
              <div className="flex items-center gap-2">
                {ACCENT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setCalc({ ...calc, accent_color: color })}
                    style={{ backgroundColor: color }}
                    className={`w-7 h-7 rounded-full transition ${
                      calc.accent_color === color ? 'ring-2 ring-offset-2 ring-slate-900 scale-110' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Поля калькулятора */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-slate-900">2. Поля калькулятора</h2>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => addField('range')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Ползунок
                </button>
                <button
                  type="button"
                  onClick={() => addField('select')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Выбор
                </button>
                <button
                  type="button"
                  onClick={() => addField('checkbox')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                >
                  <Plus className="w-3.5 h-3.5" /> Чекбокс
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {calc.fields.map((field, index) => (
                <div
                  key={field.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-slate-200 text-slate-800 px-2 py-0.5 rounded">
                        {field.id}
                      </span>
                      <span className="text-xs text-slate-500 uppercase">{field.type}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeField(index)}
                      className="text-slate-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    <input
                      value={field.label_ru}
                      onChange={(e) => updateField(index, { label_ru: e.target.value })}
                      placeholder="Название (РУС)"
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      value={field.label_kz}
                      onChange={(e) => updateField(index, { label_kz: e.target.value })}
                      placeholder="Название (ҚАЗ)"
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white"
                    />
                  </div>

                  {field.type === 'range' && (
                    <div className="grid grid-cols-4 gap-2">
                      <div>
                        <label className="text-[11px] text-slate-500">Мин</label>
                        <input
                          type="number"
                          value={field.min ?? 0}
                          onChange={(e) => updateField(index, { min: Number(e.target.value) })}
                          className="w-full px-2 py-1 text-sm rounded-lg border border-slate-300 bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500">Макс</label>
                        <input
                          type="number"
                          value={field.max ?? 100}
                          onChange={(e) => updateField(index, { max: Number(e.target.value) })}
                          className="w-full px-2 py-1 text-sm rounded-lg border border-slate-300 bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500">Шаг</label>
                        <input
                          type="number"
                          step="any"
                          value={field.step ?? 1}
                          onChange={(e) => updateField(index, { step: Number(e.target.value) })}
                          className="w-full px-2 py-1 text-sm rounded-lg border border-slate-300 bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-500">Ед. изм.</label>
                        <input
                          value={field.unit_ru ?? ''}
                          onChange={(e) =>
                            updateField(index, { unit_ru: e.target.value, unit_kz: e.target.value })
                          }
                          placeholder="м²"
                          className="w-full px-2 py-1 text-sm rounded-lg border border-slate-300 bg-white"
                        />
                      </div>
                    </div>
                  )}

                  {field.type === 'checkbox' && (
                    <div>
                      <label className="text-[11px] text-slate-500">
                        Значение в формуле при включении
                      </label>
                      <input
                        type="number"
                        value={field.value ?? 0}
                        onChange={(e) => updateField(index, { value: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                  )}

                  {field.type === 'select' && (
                    <div className="space-y-2">
                      {(field.options || []).map((opt, optIdx) => (
                        <div key={optIdx} className="grid grid-cols-12 gap-1.5 items-center">
                          <input
                            value={opt.label_ru}
                            onChange={(e) => {
                              const opts = [...(field.options || [])];
                              opts[optIdx] = { ...opts[optIdx], label_ru: e.target.value };
                              updateField(index, { options: opts });
                            }}
                            placeholder="Вариант РУС"
                            className="col-span-4 px-2 py-1 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                          <input
                            value={opt.label_kz}
                            onChange={(e) => {
                              const opts = [...(field.options || [])];
                              opts[optIdx] = { ...opts[optIdx], label_kz: e.target.value };
                              updateField(index, { options: opts });
                            }}
                            placeholder="Вариант ҚАЗ"
                            className="col-span-4 px-2 py-1 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                          <input
                            type="number"
                            value={opt.value}
                            onChange={(e) => {
                              const opts = [...(field.options || [])];
                              opts[optIdx] = { ...opts[optIdx], value: Number(e.target.value) };
                              updateField(index, { options: opts });
                            }}
                            placeholder="Цена"
                            className="col-span-3 px-2 py-1 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const opts = (field.options || []).filter((_, i) => i !== optIdx);
                              updateField(index, { options: opts });
                            }}
                            className="col-span-1 text-slate-400 hover:text-red-600 flex justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateField(index, {
                            options: [
                              ...(field.options || []),
                              { label_ru: 'Новый вариант', label_kz: 'Жаңа нұсқа', value: 10000 },
                            ],
                          })
                        }
                        className="text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        + Добавить вариант
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Формула */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="font-bold text-slate-900">3. Формула расчета цены</h2>
            <p className="text-xs text-slate-500">
              Используйте ID полей сверху и знаки <code>+ - * / ( )</code>. Доступные переменные:{' '}
              {calc.fields.map((f) => (
                <code key={f.id} className="bg-slate-100 px-1.5 py-0.5 rounded mx-0.5 text-slate-800">
                  {f.id}
                </code>
              ))}
            </p>
            <input
              value={calc.formula}
              onChange={(e) => setCalc({ ...calc, formula: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-300"
              placeholder="length * material + stone"
            />
          </section>
        </div>

        {/* Живой предпросмотр */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3 text-center">
            Предпросмотр (как увидит клиент)
          </div>
          <PublicCalculator calculator={calc} plan={plan} isPreview />
        </div>
      </div>
    </div>
  );
}
