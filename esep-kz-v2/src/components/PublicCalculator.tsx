'use client';

import { useMemo, useState } from 'react';
import { MessageCircle, Check, Sparkles } from 'lucide-react';
import {
  CalcField,
  Lang,
  buildLeadDetails,
  buildWhatsAppUrl,
  evaluateFormula,
  formatPrice,
  getInitialValues,
  getPlanConfig,
} from '@/lib/calculator-utils';

interface PublicCalculatorProps {
  calculator: {
    id: string;
    slug: string;
    title_ru: string;
    title_kz: string;
    subtitle_ru: string;
    subtitle_kz: string;
    currency: string;
    accent_color: string;
    whatsapp_phone: string;
    fields: CalcField[];
    formula: string;
  };
  plan: string;
  isPreview?: boolean;
  isEmbed?: boolean;
}

export default function PublicCalculator({
  calculator,
  plan,
  isPreview = false,
  isEmbed = false,
}: PublicCalculatorProps) {
  const [lang, setLang] = useState<Lang>('ru');
  const [values, setValues] = useState<Record<string, number | boolean>>(() =>
    getInitialValues(calculator.fields)
  );
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState(false);

  const planConfig = getPlanConfig(plan);

  const effectiveValues = useMemo(() => {
    const defaults = getInitialValues(calculator.fields);
    return { ...defaults, ...values };
  }, [calculator.fields, values]);

  const { value: total, error: formulaError } = useMemo(
    () => evaluateFormula(calculator.formula, calculator.fields, effectiveValues),
    [calculator.formula, calculator.fields, effectiveValues]
  );

  const title = lang === 'kz' && calculator.title_kz ? calculator.title_kz : calculator.title_ru;
  const subtitle =
    lang === 'kz' && calculator.subtitle_kz ? calculator.subtitle_kz : calculator.subtitle_ru;
  const accent = calculator.accent_color || '#10b981';

  async function handleWhatsAppClick() {
    const details = buildLeadDetails(calculator.fields, effectiveValues, lang);
    const waUrl = buildWhatsAppUrl(calculator, details, total, lang);

    if (!isPreview) {
      setSending(true);
      try {
        await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          keepalive: true,
          body: JSON.stringify({
            calculatorId: calculator.id,
            totalPrice: total,
            details,
            lang,
          }),
        });
      } catch {
        // Не блокируем переход в WhatsApp при сбое сети
      } finally {
        setSending(false);
      }
    }

    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 3000);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <div
      className={`w-full max-w-md mx-auto bg-white rounded-3xl border border-slate-200 overflow-hidden ${
        isEmbed ? 'shadow-none' : 'shadow-lg shadow-slate-200/60'
      }`}
    >
      {/* Шапка */}
      <div className="p-6 pb-5 border-b border-slate-100">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-snug">{title}</h1>
            {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 shrink-0">
            <button
              type="button"
              onClick={() => setLang('ru')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                lang === 'ru' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              РУС
            </button>
            <button
              type="button"
              onClick={() => setLang('kz')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                lang === 'kz' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
              }`}
            >
              ҚАЗ
            </button>
          </div>
        </div>
      </div>

      {/* Поля */}
      <div className="p-6 space-y-5">
        {calculator.fields.map((field) => {
          const fieldLabel =
            lang === 'kz' && field.label_kz ? field.label_kz : field.label_ru;
          const unit = lang === 'kz' && field.unit_kz ? field.unit_kz : field.unit_ru || '';

          if (field.type === 'range') {
            const currentVal = Number(effectiveValues[field.id] ?? field.min ?? 0);
            return (
              <div key={field.id}>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-slate-700">{fieldLabel}</label>
                  <span
                    className="text-sm font-bold px-2.5 py-0.5 rounded-lg"
                    style={{ backgroundColor: `${accent}18`, color: accent }}
                  >
                    {currentVal}
                    {unit ? ` ${unit}` : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={field.min ?? 1}
                  max={field.max ?? 100}
                  step={field.step ?? 1}
                  value={currentVal}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [field.id]: Number(e.target.value) }))
                  }
                  style={{ accentColor: accent }}
                  className="w-full h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>
                    {field.min ?? 1} {unit}
                  </span>
                  <span>
                    {field.max ?? 100} {unit}
                  </span>
                </div>
              </div>
            );
          }

          if (field.type === 'select') {
            const currentVal = Number(effectiveValues[field.id] ?? 0);
            return (
              <div key={field.id}>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  {fieldLabel}
                </label>
                <div className="grid gap-2">
                  {(field.options || []).map((opt, idx) => {
                    const isSelected = Number(opt.value) === currentVal;
                    const optLabel =
                      lang === 'kz' && opt.label_kz ? opt.label_kz : opt.label_ru;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setValues((prev) => ({ ...prev, [field.id]: Number(opt.value) }))
                        }
                        style={
                          isSelected
                            ? { borderColor: accent, backgroundColor: `${accent}10` }
                            : undefined
                        }
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between transition ${
                          isSelected
                            ? 'text-slate-900'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span>{optLabel}</span>
                        {isSelected && <Check className="w-4 h-4 shrink-0" style={{ color: accent }} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          }

          if (field.type === 'checkbox') {
            const checked = Boolean(effectiveValues[field.id]);
            return (
              <label
                key={field.id}
                style={
                  checked ? { borderColor: accent, backgroundColor: `${accent}10` } : undefined
                }
                className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                  checked ? 'text-slate-900' : 'border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [field.id]: e.target.checked }))
                  }
                  style={{ accentColor: accent }}
                  className="w-4 h-4 rounded"
                />
                <span className="text-sm font-medium">{fieldLabel}</span>
              </label>
            );
          }

          return null;
        })}
      </div>

      {/* Итог и кнопка WhatsApp */}
      <div className="p-6 pt-4 bg-slate-50 border-t border-slate-100">
        <div className="flex items-baseline justify-between mb-4">
          <span className="text-sm text-slate-500">
            {lang === 'kz' ? 'Шамамен құны:' : 'Ориентировочно:'}
          </span>
          <span className="text-2xl font-extrabold text-slate-900">
            {formulaError ? '—' : formatPrice(total, calculator.currency)}
          </span>
        </div>

        {formulaError && <p className="text-xs text-red-600 mb-3">{formulaError}</p>}

        <button
          type="button"
          disabled={sending || Boolean(formulaError)}
          onClick={handleWhatsAppClick}
          className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-50"
        >
          <MessageCircle className="w-5 h-5" />
          {sending
            ? lang === 'kz'
              ? 'Жіберілуде...'
              : 'Сохраняем...'
            : lang === 'kz'
            ? 'Есепті WhatsApp-қа жіберу'
            : 'Отправить расчет в WhatsApp'}
        </button>

        {sentNotice && (
          <p className="text-center text-xs text-emerald-700 mt-2">
            {lang === 'kz'
              ? 'WhatsApp ашылды! Өтінім сақталды.'
              : 'Открыли WhatsApp с готовым расчетом!'}
          </p>
        )}

        {!planConfig.hideBranding && (
          <div className="mt-4 pt-3 border-t border-slate-200/80 text-center">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-600 transition"
            >
              <Sparkles className="w-3 h-3" />
              {lang === 'kz' ? 'Esep.kz арқылы жасалған' : 'Сделано на Esep.kz'}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
