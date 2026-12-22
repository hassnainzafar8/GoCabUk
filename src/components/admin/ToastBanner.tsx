import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastNotice {
  id: number;
  tone: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

const STYLES: Record<ToastNotice['tone'], string> = {
  success: 'border-[#B6E0D6] bg-[#EBF7F4] text-[#0F5E4F]',
  error: 'border-[#F2C6C2] bg-[#FEF3F2] text-[#9A281F]',
  warning: 'border-[#F5D08A] bg-[#FFFBEB] text-[#854D0E]',
  info: 'border-[#C5D8EA] bg-[#EEF4FA] text-[#1A4B7A]',
};

export function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: ToastNotice | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error' || toast.tone === 'warning'
        ? AlertCircle
        : Info;

  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 flex max-w-md items-start gap-2.5 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg ${STYLES[toast.tone]}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="rounded p-0.5 opacity-75 hover:opacity-100"
        aria-label="Dismiss message"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
