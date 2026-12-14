export type Lang = 'ru' | 'kz';

export interface FieldOption {
  label_ru: string;
  label_kz: string;
  value: number;
}

export interface CalcField {
  id: string;
  type: 'range' | 'select' | 'checkbox';
  label_ru: string;
  label_kz: string;
  unit_ru?: string;
  unit_kz?: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  options?: FieldOption[];
  defaultValue: number | boolean;
}

export interface CalculatorRecord {
  id: string;
  user_id: string;
  slug: string;
  title_ru: string;
  title_kz: string;
  subtitle_ru: string;
  subtitle_kz: string;
  currency: string;
  accent_color: string;
  whatsapp_phone: string;
  telegram_chat_id: string | null;
  fields: CalcField[];
  formula: string;
  is_published: boolean;
  views_count: number;
  created_at: string;
  updated_at: string;
}

export interface LeadRecord {
  id: string;
  calculator_id: string;
  total_price: number;
  details: Record<string, string>;
  lang: string;
  created_at: string;
  calculators?: { title_ru: string; slug: string; currency: string } | null;
}

export interface PlanConfig {
  maxCalculators: number;
  telegramEnabled: boolean;
  hideBranding: boolean;
  label: string;
  price: string;
}

export const PLAN_LIMITS: Record<string, PlanConfig> = {
  free: {
    maxCalculators: 1,
    telegramEnabled: false,
    hideBranding: false,
    label: 'FREE',
    price: '0 ₸',
  },
  pro: {
    maxCalculators: 5,
    telegramEnabled: true,
    hideBranding: true,
    label: 'PRO',
    price: '3 990 ₸ / мес',
  },
  agency: {
    maxCalculators: 50,
    telegramEnabled: true,
    hideBranding: true,
    label: 'AGENCY',
    price: '9 900 ₸ / мес',
  },
};

export function getPlanConfig(plan?: string | null): PlanConfig {
  return PLAN_LIMITS[plan || 'free'] || PLAN_LIMITS.free;
}

export function getInitialValues(fields: CalcField[]): Record<string, number | boolean> {
  const result: Record<string, number | boolean> = {};
  for (const f of fields) {
    if (f.type === 'checkbox') {
      result[f.id] = Boolean(f.defaultValue);
    } else if (f.type === 'select') {
      const num = Number(f.defaultValue);
      result[f.id] = Number.isFinite(num) ? num : (f.options?.[0]?.value ?? 0);
    } else {
      const num = Number(f.defaultValue);
      result[f.id] = Number.isFinite(num) ? num : (f.min ?? 0);
    }
  }
  return result;
}

export function evaluateFormula(
  formula: string,
  fields: CalcField[],
  values: Record<string, number | boolean>
): { value: number; error: string | null } {
  try {
    const scope: Record<string, number> = {};
    for (const f of fields) {
      const raw = values[f.id];
      if (f.type === 'checkbox') {
        scope[f.id] = raw ? Number(f.value ?? 0) : 0;
      } else {
        const num = Number(raw);
        scope[f.id] = Number.isFinite(num) ? num : 0;
      }
    }

    const cleaned = formula.trim();
    if (!cleaned) return { value: 0, error: null };

    if (!/^[a-zA-Z0-9_+\-*/().,\s]+$/.test(cleaned)) {
      return { value: 0, error: 'Недопустимые символы в формуле' };
    }

    const keys = Object.keys(scope);
    const vals = keys.map((k) => scope[k]);
    const fn = new Function(...keys, `"use strict"; return (${cleaned});`);
    const res = Number(fn(...vals));

    if (!Number.isFinite(res)) {
      return { value: 0, error: 'Результат не является числом' };
    }
    return { value: Math.max(0, Math.round(res)), error: null };
  } catch {
    return { value: 0, error: 'Ошибка в синтаксисе формулы' };
  }
}

export function formatPrice(amount: number, currency: string): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} ${currency}`;
}

export function buildLeadDetails(
  fields: CalcField[],
  values: Record<string, number | boolean>,
  lang: Lang
): Record<string, string> {
  const details: Record<string, string> = {};
  for (const f of fields) {
    const label = lang === 'kz' && f.label_kz ? f.label_kz : f.label_ru;
    const raw = values[f.id];

    if (f.type === 'checkbox') {
      details[label] = raw ? (lang === 'kz' ? 'Иә' : 'Да') : (lang === 'kz' ? 'Жоқ' : 'Нет');
    } else if (f.type === 'select') {
      const opt = f.options?.find((o) => Number(o.value) === Number(raw));
      details[label] = opt
        ? lang === 'kz' && opt.label_kz
          ? opt.label_kz
          : opt.label_ru
        : String(raw);
    } else {
      const unit = lang === 'kz' && f.unit_kz ? f.unit_kz : f.unit_ru || '';
      details[label] = `${raw}${unit ? ' ' + unit : ''}`;
    }
  }
  return details;
}

export function buildWhatsAppUrl(
  calc: Pick<CalculatorRecord, 'title_ru' | 'title_kz' | 'whatsapp_phone' | 'currency'>,
  details: Record<string, string>,
  total: number,
  lang: Lang
): string {
  const cleanPhone = (calc.whatsapp_phone || '').replace(/\D/g, '');
  const title = lang === 'kz' && calc.title_kz ? calc.title_kz : calc.title_ru;
  const lines = Object.entries(details).map(([k, v]) => `• ${k}: ${v}`);

  const message =
    lang === 'kz'
      ? `Сәлеметсіз бе! Калькуляторда есептедім (${title}):\n${lines.join('\n')}\n\nАлдын ала құны: ~${formatPrice(total, calc.currency)}\nТолығырақ білгім келеді.`
      : `Здравствуйте! Посчитал(а) на калькуляторе (${title}):\n${lines.join('\n')}\n\nОриентировочно: ~${formatPrice(total, calc.currency)}\nХочу уточнить детали.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export interface PresetTemplate {
  key: 'mebel' | 'cargo' | 'remont';
  name: string;
  badge: string;
  data: {
    title_ru: string;
    title_kz: string;
    subtitle_ru: string;
    subtitle_kz: string;
    currency: string;
    accent_color: string;
    formula: string;
    fields: CalcField[];
  };
}

export const PRESET_TEMPLATES: PresetTemplate[] = [
  {
    key: 'mebel',
    name: 'Мебель на заказ',
    badge: 'Астана / Алматы',
    data: {
      title_ru: 'Расчет кухни на заказ',
      title_kz: 'Тапсырысқа ас үй есептеу',
      subtitle_ru: 'Узнайте примерную стоимость за 30 секунд',
      subtitle_kz: 'Шамамен құнын 30 секундта біліңіз',
      currency: '₸',
      accent_color: '#10b981',
      formula: 'length * material + stone + delivery',
      fields: [
        {
          id: 'length',
          type: 'range',
          label_ru: 'Длина кухни',
          label_kz: 'Ас үй ұзындығы',
          unit_ru: 'м',
          unit_kz: 'м',
          min: 2,
          max: 8,
          step: 0.5,
          defaultValue: 3.5,
        },
        {
          id: 'material',
          type: 'select',
          label_ru: 'Материал фасада',
          label_kz: 'Қасбет материалы',
          options: [
            { label_ru: 'ЛДСП (Эконом)', label_kz: 'ЛДСП (Эконом)', value: 145000 },
            { label_ru: 'МДФ Пленка', label_kz: 'МДФ Пленка', value: 195000 },
            { label_ru: 'МДФ Эмаль / Акрил', label_kz: 'МДФ Эмаль / Акрил', value: 265000 },
          ],
          defaultValue: 195000,
        },
        {
          id: 'stone',
          type: 'checkbox',
          label_ru: 'Столешница искусственный камень (+130 000 ₸)',
          label_kz: 'Жасанды тас үстел (+130 000 ₸)',
          value: 130000,
          defaultValue: false,
        },
        {
          id: 'delivery',
          type: 'checkbox',
          label_ru: 'Доставка и сборка под ключ (+45 000 ₸)',
          label_kz: 'Жеткізу және орнату (+45 000 ₸)',
          value: 45000,
          defaultValue: true,
        },
      ],
    },
  },
  {
    key: 'cargo',
    name: 'Карго из Китая',
    badge: '1688 / Pinduoduo',
    data: {
      title_ru: 'Калькулятор доставки из Китая',
      title_kz: 'Қытайдан жеткізу калькуляторы',
      subtitle_ru: 'Тариф до вашего города с проверкой товара',
      subtitle_kz: 'Қалаңызға дейін жеткізу тарифі',
      currency: '₸',
      accent_color: '#f59e0b',
      formula: 'weight * rate + city + packaging',
      fields: [
        {
          id: 'weight',
          type: 'range',
          label_ru: 'Вес груза',
          label_kz: 'Жүк салмағы',
          unit_ru: 'кг',
          unit_kz: 'кг',
          min: 1,
          max: 100,
          step: 1,
          defaultValue: 10,
        },
        {
          id: 'rate',
          type: 'select',
          label_ru: 'Способ доставки',
          label_kz: 'Жеткізу түрі',
          options: [
            { label_ru: 'Авто стандарт (12–16 дней)', label_kz: 'Авто стандарт (12–16 күн)', value: 2100 },
            { label_ru: 'Авто экспресс (7–10 дней)', label_kz: 'Авто экспресс (7–10 күн)', value: 2900 },
            { label_ru: 'Авиа (3–5 дней)', label_kz: 'Авиа (3–5 күн)', value: 4800 },
          ],
          defaultValue: 2100,
        },
        {
          id: 'city',
          type: 'select',
          label_ru: 'Город получения',
          label_kz: 'Қала',
          options: [
            { label_ru: 'Алматы (самовывоз)', label_kz: 'Алматы', value: 0 },
            { label_ru: 'Астана', label_kz: 'Астана', value: 2500 },
            { label_ru: 'Шымкент / Регионы', label_kz: 'Шымкент / Аймақтар', value: 3000 },
          ],
          defaultValue: 0,
        },
        {
          id: 'packaging',
          type: 'checkbox',
          label_ru: 'Усиленная упаковка + обрешетка (+4 500 ₸)',
          label_kz: 'Қосымша қаптама (+4 500 ₸)',
          value: 4500,
          defaultValue: false,
        },
      ],
    },
  },
  {
    key: 'remont',
    name: 'Ремонт квартир',
    badge: 'Новостройки РК',
    data: {
      title_ru: 'Расчет ремонта квартиры',
      title_kz: 'Пәтер жөндеу құнын есептеу',
      subtitle_ru: 'Работа + черновые материалы по площади',
      subtitle_kz: 'Алаңы бойынша жөндеу құны',
      currency: '₸',
      accent_color: '#2563eb',
      formula: 'area * tier + design + cleaning',
      fields: [
        {
          id: 'area',
          type: 'range',
          label_ru: 'Площадь квартиры',
          label_kz: 'Пәтер ауданы',
          unit_ru: 'м²',
          unit_kz: 'м²',
          min: 25,
          max: 180,
          step: 5,
          defaultValue: 65,
        },
        {
          id: 'tier',
          type: 'select',
          label_ru: 'Класс ремонта',
          label_kz: 'Жөндеу санаты',
          options: [
            { label_ru: 'Косметический', label_kz: 'Косметикалық', value: 35000 },
            { label_ru: 'Комфорт (под ключ)', label_kz: 'Комфорт', value: 65000 },
            { label_ru: 'Бизнес / Дизайнерский', label_kz: 'Бизнес / Дизайнерлік', value: 105000 },
          ],
          defaultValue: 65000,
        },
        {
          id: 'design',
          type: 'checkbox',
          label_ru: 'Нужен дизайн-проект (+350 000 ₸)',
          label_kz: 'Дизайн-жоба қажет (+350 000 ₸)',
          value: 350000,
          defaultValue: false,
        },
        {
          id: 'cleaning',
          type: 'checkbox',
          label_ru: 'Послеремонтный клининг (+55 000 ₸)',
          label_kz: 'Жөндеуден кейінгі тазалау (+55 000 ₸)',
          value: 55000,
          defaultValue: true,
        },
      ],
    },
  },
];
