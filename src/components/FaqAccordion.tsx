import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../types/booking';

export function FaqAccordion({ items, idPrefix = 'faq' }: { items: FaqItem[]; idPrefix?: string }) {
  return (
    <div className="divide-y divide-[#DCE3EA] border-t border-b border-[#DCE3EA]">
      {items.map((item, index) => (
        <details key={`${idPrefix}-${index}`} className="group py-1">
          <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-semibold text-[#10243A] hover:text-[#0F7E69] transition-colors">
            <span>{item.question}</span>
            <ChevronDown
              className="faq-chevron h-5 w-5 shrink-0 text-[#506072] transition-transform duration-150"
              aria-hidden="true"
            />
          </summary>
          <p className="pb-5 pr-8 text-[15px] leading-relaxed text-[#506072] max-w-[70ch]">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
