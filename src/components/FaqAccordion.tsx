import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../types/booking';

export function FaqAccordion({ items, idPrefix = 'faq' }: { items: FaqItem[]; idPrefix?: string }) {
  return (
    <div className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
      {items.map((item, index) => (
        <details key={`${idPrefix}-${index}`} className="group py-2">
          <summary className="flex min-h-[48px] cursor-pointer items-center justify-between gap-4 py-4 text-left font-semibold text-[var(--color-secondary)] hover:text-[var(--color-secondary)] hover:decoration-[var(--color-accent)]">
            <span>{item.question}</span>
            <ChevronDown
              className="faq-chevron h-6 w-6 shrink-0 text-[var(--text-muted)] transition-transform duration-200"
              aria-hidden="true"
            />
          </summary>
          <p className="max-w-[70ch] pb-6 pr-8 text-[var(--text-muted)]">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
