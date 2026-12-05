import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { decode } from '@toon-format/toon';

export interface GlobalContent {
  name: string;
  tagline: string;
  description: string;
  url: string;
  title_postfix: string;
  og_image: string;
}

export interface HomeContent {
  heading: string;
  caption: string;
  placeholder: string;
  add_label: string;
  remove_label: string;
  shuffle_label: string;
  range_legend: string;
  unit: string;
  meta: string;
  empty: string;
  chart_label: string;
  trends: { rising: string; falling: string; steady: string };
  ranges: { label: string; start: number }[];
}

export interface PageMeta {
  title: string | null;
  description: string;
  og_image: string;
}

export interface PageOptions {
  noindex?: boolean;
}

export interface PageContent<C = Record<string, unknown>> {
  meta: PageMeta;
  options: PageOptions | null;
  content: C;
}

function readToon(filename: string): string {
  return readFileSync(join(process.cwd(), 'src/content', filename), 'utf-8');
}

export function loadGlobal(): GlobalContent {
  return decode(readToon('global.toon')) as unknown as GlobalContent;
}

export function loadPage<C = Record<string, unknown>>(name: string): PageContent<C> {
  return decode(readToon(`${name}.toon`)) as unknown as PageContent<C>;
}
