# فحوصات الألعاب

- `node engine.mjs`: يلعب كل الألعاب بلاعبين وهميين.
- الباقي يحتاج `npx wrangler dev --port 8799` شغّال من `jalsa_online` و Playwright:
  - `node tv-layout.js 0 19 6`: مقاسات التلفزيون.
  - `node phone-layout.js 0 18`: الجوالات.
  - `node leader.js`: تحكم الليدر.
  - `node judge.js 8` أو `node judge.js 5 own`: لعبة القاضي (سوّ مجلد `ju` جنبه أول).
