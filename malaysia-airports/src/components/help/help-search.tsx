'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { localeHref } from '@/lib/locale';
import { useLang } from '@/lib/i18n/client';
import { cn } from '@/lib/cn';
import { LocaleLink } from '@/components/common/locale-link';
import { Icon } from '@/components/ui/icon';

export interface HelpSearchItem {
  id: string;
  /** The answer's final address (`faqHref`), so a result never costs a redirect hop. */
  href: string;
  topicTitle: string;
  question: string;
  answer: string;
}

const LIMIT = 8;

function normalise(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Ranked match: every word must appear; words in the question count double. */
export function searchHelp(items: readonly HelpSearchItem[], query: string): HelpSearchItem[] {
  const words = normalise(query).split(/[^a-z0-9]+/).filter((word) => word.length > 1);
  if (words.length === 0) return [];
  return items
    .map((item) => {
      const question = normalise(item.question);
      const rest = normalise(`${item.answer} ${item.topicTitle}`);
      let score = 0;
      for (const word of words) {
        if (question.includes(word)) score += 2;
        else if (rest.includes(word)) score += 1;
        else return { item, score: 0 };
      }
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}

/** The search's own words, translated on the server (`{count}` and `{query}` are filled in here). */
export interface HelpSearchWords {
  resultsOne: string;
  resultsOther: string;
  noResults: string;
  noResultsHint: string;
  searchSite: string;
}

const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

export interface HelpSearchProps {
  items: readonly HelpSearchItem[];
  words: HelpSearchWords;
  /** The field's accessible name ("Search help"). */
  label: string;
  /** The placeholder from 30rem of field width, and the shorter one below it. */
  placeholder: string;
  placeholderShort: string;
  className?: string;
}

/**
 * Round 15 (spec 3.14 block 1; mockup help-*): the help centre's one search, a quiet pill under the
 * h1 that is fully on the first screen. It searches the help questions as you type; each result
 * links to its answer's final address. Without JavaScript the form submits to the site search page.
 */
export function HelpSearch({ items, words, label, placeholder, placeholderShort, className }: HelpSearchProps) {
  const lang = useLang();
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchHelp(items, query), [items, query]);
  // V1-01: text typed before hydration stays in the field (React does not overwrite it while
  // hydrating) but not in the state, so the results stayed empty and typing the same text again
  // changed nothing. Adopt it once after mount, as `SearchField` does (A-09).
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const early = input.current?.value ?? '';
    if (early) setQuery(early);
  }, []);
  const active = query.trim().length > 1;

  return (
    <div className={cn('help-search', className)}>
      {/* AX-T2 (V4-10): the search landmark is named, as the other search landmarks of the site are. */}
      <form role="search" aria-label={label} action={localeHref(lang, '/search')} method="get" onSubmit={(event) => event.preventDefault()} className="help-find">
        <Icon name="search" strokeWidth={2} className="help-find-icon" />
        <label htmlFor="help-search-field" className="sr-only">
          {label}
        </label>
        <span className="help-find-field">
          {/* A single space keeps :placeholder-shown working; the visible placeholder is the span (two lengths, by field width). */}
          <input
            ref={input}
            id="help-search-field"
            type="search"
            name="q"
            enterKeyHint="search"
            autoComplete="off"
            placeholder=" "
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="help-find-input peer"
          />
          <span aria-hidden="true" className="help-find-placeholder">
            <span className="help-find-short">{placeholderShort}</span>
            <span className="help-find-long">{placeholder}</span>
          </span>
        </span>
      </form>
      <p role="status" className={active ? 'type-body-sm help-search-status text-ink-2' : 'sr-only'}>
        {active
          ? results.length > 0
            ? fill(results.length === 1 ? words.resultsOne : words.resultsOther, { count: results.length })
            : fill(words.noResults, { query: query.trim() })
          : ''}
      </p>
      {active ? (
        results.length > 0 ? (
          <ul className="help-results">
            {results.slice(0, LIMIT).map((item) => (
              <li key={item.id}>
                <LocaleLink href={item.href} className="help-result">
                  <span className="min-w-0 flex-1">
                    <span className="type-body block font-medium text-ink">{item.question}</span>
                    <span className="type-body-sm block text-ink-2">{item.topicTitle}</span>
                  </span>
                  <Icon name="chevron-right" strokeWidth={2} className="help-row-chevron" />
                </LocaleLink>
              </li>
            ))}
          </ul>
        ) : (
          <div className="help-results help-results-empty">
            <p className="type-body-sm text-ink-2">{words.noResultsHint}</p>
            <LocaleLink href={`/search?q=${encodeURIComponent(query.trim())}`} className="link-action type-body-sm mt-1">
              {fill(words.searchSite, { query: query.trim() })}
              <Icon name="arrow-right" size="sm" />
            </LocaleLink>
          </div>
        )
      ) : null}
    </div>
  );
}
