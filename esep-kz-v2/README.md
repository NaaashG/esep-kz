# Esep.kz — SaaS конструктор калькуляторов для бизнеса в Казахстане

Готовый проект на **Next.js 15 + Supabase + Telegram Bot API**.

## 1. Запуск на компьютере

```bash
npm install --legacy-peer-deps
npm run dev
```

Откройте **http://localhost:3000**.

## 2. Настройка Telegram-уведомлений

1. Откройте Telegram, найдите **@BotFather** и отправьте `/newbot`.
2. Придумайте имя и юзернейм бота (например, `esep_leads_bot`).
3. Скопируйте полученный токен вида `123456789:AAH...` и вставьте в `.env.local` в строку `TELEGRAM_BOT_TOKEN=...`.
4. Откройте своего нового бота в Telegram и нажмите кнопку **Start** (`/start`).
5. Узнайте свой числовой `Chat ID` у бота **@userinfobot** и вставьте его в редакторе калькулятора в поле **Telegram Chat ID**.

## 3. Как включить PRO-тариф себе или клиенту

В Supabase откройте **SQL Editor** и выполните:

```sql
update public.profiles
set plan = 'pro'
where email = 'почта-клиента@mail.kz';
```

## 4. Публикация в интернет (Vercel)

Подробная инструкция лежит в файле `DEPLOY_VERCEL.md`.
