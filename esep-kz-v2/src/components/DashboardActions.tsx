'use client';

import { useState } from 'react';
import { Copy, Check, Code2, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

interface DashboardActionsProps {
  calculatorId: string;
  slug: string;
}

export default function DashboardActions({ calculatorId, slug }: DashboardActionsProps) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  function getBaseUrl() {
    if (typeof window !== 'undefined') return window.location.origin;
    return process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  }

  async function copyLink() {
    await navigator.clipboard.writeText(`${getBaseUrl()}/c/${slug}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  async function copyEmbed() {
    const snippet = `<iframe src="${getBaseUrl()}/c/${slug}?embed=1" width="100%" height="680" frameborder="0" style="border:none;max-width:460px;margin:0 auto;display:block;"></iframe>`;
    await navigator.clipboard.writeText(snippet);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 2000);
  }

  async function handleDelete() {
    if (!confirm('Удалить этот калькулятор и все его заявки?')) return;
    setDeleting(true);
    const supabase = createClient();
    await supabase.from('calculators').delete().eq('id', calculatorId);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
      >
        {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
        {copiedLink ? 'Скопировано' : 'Ссылка'}
      </button>

      <button
        type="button"
        onClick={copyEmbed}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
      >
        {copiedEmbed ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Code2 className="w-3.5 h-3.5" />}
        {copiedEmbed ? 'Код скопирован' : 'Код для сайта'}
      </button>

      <button
        type="button"
        disabled={deleting}
        onClick={handleDelete}
        title="Удалить"
        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition disabled:opacity-50"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
