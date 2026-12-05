import type { AlpineComponent } from 'alpinejs';

export interface WordSeries {
  rarity: number;
  frequency: number[];
}

export interface WordData {
  years: { start: number; end: number };
  sets: string[][];
  words: Record<string, WordSeries>;
}

export type Trend = 'rising' | 'falling' | 'steady';

export interface WordLabels {
  unit: string;
  meta: string;
  empty: string;
  chart_label: string;
  trends: Record<Trend, string>;
}

export interface WordRarityOptions {
  data: WordData;
  labels: WordLabels;
  max?: number;
}

export interface RarityItem {
  id: string;
  word: string;
  hue: string;
  found: boolean;
  rarity: number | null;
  meta: string;
  label: string;
  bars: string;
}

interface Tick {
  year: number;
  pct: number;
}

interface State {
  words: string[];
  draft: string;
  start: number;
  end: number;
  set: number;
  items: RarityItem[];
  ticks: Tick[];
  readonly full: boolean;
  init(): void;
  add(): void;
  remove(word: string): void;
  removeLast(): void;
  shuffle(): void;
  refresh(): void;
  describe(word: string, hue: string): RarityItem;
}

const HUES = ['apricot', 'tradewind', 'wisteria', 'pistachio', 'honey'];
const CHART_WIDTH = 460;
const CHART_HEIGHT = 72;

export function wordRarity({ data, labels, max = 5 }: WordRarityOptions): AlpineComponent<State> {
  return {
    words: [...data.sets[0]],
    draft: '',
    start: data.years.start,
    end: data.years.end,
    set: 0,
    items: [],
    ticks: [],

    init() {
      this.$watch('words', () => this.refresh());
      this.$watch('start', () => this.refresh());
      this.refresh();
    },

    get full() {
      return this.words.length >= max;
    },

    add() {
      const word = this.draft.trim().toLowerCase();
      this.draft = '';
      if (!word || this.full || this.words.includes(word)) return;
      this.words = [...this.words, word];
    },

    remove(word) {
      this.words = this.words.filter((w) => w !== word);
    },

    removeLast() {
      if (this.draft || !this.words.length) return;
      this.words = this.words.slice(0, -1);
    },

    shuffle() {
      this.set = (this.set + 1) % data.sets.length;
      this.words = [...data.sets[this.set]];
      this.draft = '';
    },

    refresh() {
      this.items = this.words.map((word, i) => this.describe(word, HUES[i % HUES.length]));
      this.ticks = axisTicks(this.start, this.end);
    },

    describe(word, hue) {
      const id = word.replace(/\W/g, '');
      const entry = data.words[word];
      if (!entry) {
        return { id, word, hue, found: false, rarity: null, meta: labels.empty, label: '', bars: '' };
      }

      // Normalized to the all time peak, not the visible range
      const all = normalize(entry.frequency);
      const segment = all.slice(this.start - data.years.start);
      const peak = segment.indexOf(Math.max(...segment));

      return {
        id,
        word,
        hue,
        found: true,
        rarity: entry.rarity,
        meta: fill(labels.meta, { year: this.start + peak, trend: labels.trends[trend(all)] }),
        label: fill(labels.chart_label, { word, start: this.start, end: this.end }),
        bars: barsPath(segment),
      };
    },
  };
}

function normalize(values: number[]): number[] {
  const peak = Math.max(...values) || 1;
  return values.map((v) => v / peak);
}

function mean(values: number[]): number {
  return values.reduce((sum, v) => sum + v, 0) / (values.length || 1);
}

function trend(values: number[]): Trend {
  const recent = mean(values.slice(-25));
  const prior = mean(values.slice(-50, -25));
  if (recent > prior * 1.12) return 'rising';
  if (recent < prior * 0.88) return 'falling';
  return 'steady';
}

function barsPath(values: number[]): string {
  const slot = CHART_WIDTH / values.length;
  const width = Math.max(0.9, slot * 0.55);
  return values
    .map((v, i) => {
      const height = 2 * (1.2 + v * 33);
      const x = (i * slot + (slot - width) / 2).toFixed(2);
      const y = (CHART_HEIGHT / 2 - height / 2).toFixed(2);
      return `M${x},${y}h${width.toFixed(2)}v${height.toFixed(2)}h-${width.toFixed(2)}Z`;
    })
    .join('');
}

function axisTicks(start: number, end: number): Tick[] {
  const span = end - start;
  const step = span >= 200 ? 50 : span >= 100 ? 25 : 20;
  const years: number[] = [];
  for (let year = start; year < end - step * 0.3; year += step) years.push(year);
  years.push(end);
  return years.map((year) => ({ year, pct: ((year - start) / span) * 100 }));
}

function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''));
}
