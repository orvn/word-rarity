# @word-rarity/db

SQLite database of `packages/data/raw/ngrams`, used in production

## Build and run locally

From the repo root:

```sh
bun install
bun run --filter @word-rarity/data fetch-ngrams # skip if raw/ngrams/1grams.tsv exists, ~5 min, streams 12 GiB
bun run --filter @word-rarity/db build # writes packages/db/word-rarity.sqlite
```

Assuming `sqlite3` is installed:

```sh
sqlite3 packages/db/word-rarity.sqlite
```

```sql
.mode column
.headers on
select * from meta;
select year, match_count, printf('%.6f%%', frequency * 100) as freq
  from word_frequency where word = 'epidemic' and year between 1990 and 2019;
.quit
```

Or use this quick one-liner:

```sh
sqlite3 -header -column packages/db/word-rarity.sqlite "select year, frequency from word_frequency where word = 'zymurgy' and year >= 2000"
```

## Schema

- `words`: `id`, `word`
- `word_years`: `word_id`, `year`, `match_count`, `volume_count`, one row per word per year it was printed
- `corpus_totals`: `year`, `match_count`, `page_count`, `volume_count`, whole-corpus totals per year
- `meta`: `key`, `value`, source and build time
- `word_frequency` (view): `word`, `year`, `match_count`, `volume_count`, `frequency`, where frequency is the word's share of all 1-grams that year

```sql
select year, frequency from word_frequency where word = 'epidemic' and year between 1900 and 2019
```
