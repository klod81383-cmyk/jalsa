# فحوصات الألعاب

- `node engine.mjs`: يلعب كل الألعاب بلاعبين وهميين.
- `node challenge.mjs`: تحدي 6 ألعاب من أوله لآخره.
- الباقي يحتاج `npx wrangler dev --port 8799` شغّال من `jalsa_online` و Playwright:
  - `node tv-layout.js 0 19 6`: مقاسات التلفزيون.
  - `node phone-layout.js 0 18`: الجوالات.
  - `node leader.js`: تحكم الليدر.
  - `node judge.js 8` أو `node judge.js 5 own`: لعبة القاضي (سوّ مجلد `ju` جنبه أول).
  - `OWNER=مفتاح_المالك MINE=رمز_اللعب node shop.js`: التجربة والباقات والرموز. يشغّل البيع ويطفيه، فلا تشغّل معه غيره.
  - `node captain.js`: تصويت قائد الفريق، والطقطقة بالاسم.
