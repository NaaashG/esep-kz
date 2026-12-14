# Как выложить Esep.kz в интернет на Vercel за 5 минут

1. **Загрузите папку на GitHub:**
   - Зарегистрируйтесь на [github.com](https://github.com) и создайте новый репозиторий (например, `esep-kz`).
   - Нажмите *uploading an existing file* и перетащите туда все файлы из папки `esep-kz-v2` (кроме папок `node_modules` и `.next`, если они появились).

2. **Подключите Vercel:**
   - Зайдите на [vercel.com](https://vercel.com) через аккаунт GitHub.
   - Нажмите **Add New → Project**, выберите репозиторий `esep-kz`.
   - Раскройте раздел **Environment Variables** и добавьте 5 переменных из `.env.local`:
     - `NEXT_PUBLIC_SUPABASE_URL` = `https://lgwjrkzbftlmvdgloeru.supabase.co`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `sb_publishable_Sg4KtIoUEndypMwZ1k07Gw_icZGQPtW`
     - `TELEGRAM_BOT_TOKEN` = ваш токен от `@BotFather`
     - `NEXT_PUBLIC_ADMIN_WHATSAPP` = ваш номер WhatsApp (например, `77001234567`)
     - `NEXT_PUBLIC_SITE_URL` = после первого деплоя впишите сюда выданную ссылку `https://esep-kz.vercel.app`
   - Нажмите **Deploy**.

3. **Разрешите домен в Supabase:**
   - Откройте Supabase → **Authentication → URL Configuration**.
   - В поле **Site URL** вставьте ваш адрес от Vercel (`https://esep-kz.vercel.app`).
   - В **Redirect URLs** добавьте `https://esep-kz.vercel.app/**`.
