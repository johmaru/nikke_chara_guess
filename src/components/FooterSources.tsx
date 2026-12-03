import { ArrowSquareOut, Info } from "@phosphor-icons/react";
import type { I18nDictionary } from "../i18n/types";

export interface FooterSourcesProps {
  dict: I18nDictionary;
}

export function FooterSources({ dict }: FooterSourcesProps) {
  return (
    <footer
      id="footer-sources"
      className="mt-8 border-t border-slate-300 bg-white/90 px-4 py-6 text-slate-700"
    >
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">
          <div className="flex items-start gap-2">
            <Info
              size={18}
              weight="bold"
              className="mt-0.5 shrink-0 text-orange-700"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2 className="text-xs font-bold tracking-wide text-slate-900 uppercase sm:text-sm">
                {dict.footer.cutoffTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm wrap-anywhere">
                {dict.footer.cutoffBody}
              </p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-bold tracking-wide text-slate-900 uppercase">
            {dict.footer.sourcesTitle}
          </h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {dict.footer.sources.map((source) => (
              <li key={source.url}>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800 transition-colors hover:border-sky-600 hover:bg-sky-50"
                >
                  <span>{source.label}</span>
                  <ArrowSquareOut size={14} weight="bold" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2 border-t border-slate-200 pt-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="font-medium text-slate-800 wrap-anywhere">
              {dict.footer.copyrightNotice}
            </p>
            <a
              href={dict.footer.guidelineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-sky-800 underline underline-offset-2 hover:text-sky-950"
            >
              <span>{dict.footer.guidelineLinkLabel}</span>
              <ArrowSquareOut size={13} weight="bold" aria-hidden="true" />
            </a>
          </div>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="wrap-anywhere">{dict.footer.nonAffiliation}</p>
            <p className="shrink-0 font-mono text-[11px] text-slate-600">
              {dict.footer.inspiredBy}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
