import type { Faq } from "@/config/faqs";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {faqs.map(({ question, answer }) => (
        <details key={question} className="group">
          <summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 text-lg font-semibold hover:text-brand lg:text-xl [&::-webkit-details-marker]:hidden">
            {question}
            <svg
              aria-hidden="true"
              viewBox="0 0 12 8"
              className="w-3.5 shrink-0 fill-none stroke-brand transition-transform stroke-2 group-open:rotate-180"
            >
              <path d="M1 1.5l5 5 5-5" />
            </svg>
          </summary>
          <p className="m-0! max-w-prose pb-6 text-ink-soft lg:text-lg">
            {answer}
          </p>
        </details>
      ))}
    </div>
  );
}
