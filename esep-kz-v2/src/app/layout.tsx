import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Esep.kz — Калькуляторы стоимости для Instagram, 2GIS и сайтов',
  description:
    'Создайте интерактивный калькулятор цены за 5 минут с отправкой готовых заявок сразу в WhatsApp и Telegram. Поддержка РУС/ҚАЗ и тенге.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
