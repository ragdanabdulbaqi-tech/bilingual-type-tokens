# Bilingual type tokens

Design tokens for setting Arabic and Latin side by side, in the [DTCG 2025.10](https://www.designtokens.org/tr/2025.10/) format.

![The same Arabic heading and paragraph, first with Latin values, then with Arabic values](demo/before-after.png)

Most bilingual interfaces flip the direction and stop there. The layout mirrors correctly, but the Arabic still carries Latin sizes, weights and line heights. It ends up small, dense and tight.

Here, direction and script are kept apart:

- **Direction** belongs to the layout. CSS logical properties handle it, with no extra tokens.
- **Script** belongs to the type. A `script` modifier swaps the values.

## Values

| | Latin | Arabic | Reason |
|---|---|---|---|
| Body size | 16px | 17px | Arabic looks smaller at the same size |
| Body line height | 1.5 | 1.9 | Room for dots and vowel marks |
| Heading weight | 700 | 600 | Heavy strokes fill the counters, like a plate holding too much ink |
| Tracking | −0.02 to 0.04rem | 0 | Letter spacing pulls joined letters apart |

These are starting points, taken from the ranges in [discussion #454](https://github.com/design-tokens/community-group/discussions/454) and checked by eye in IBM Plex Sans and IBM Plex Sans Arabic. Another pair of typefaces needs its own numbers.

## Use

```bash
npm run build   # writes dist/type.css
npm test
```

There is nothing to install. Node 20 or later is enough.

```html
<link rel="stylesheet" href="dist/type.css">

<h1 class="type-heading" lang="en">Every line is cut once</h1>
<h1 class="type-heading" lang="ar" dir="rtl">كل خطّ يُحفر مرة واحدة</h1>
```

Open `demo/index.html` in a browser to see both scripts, and lines that mix them.

## Files

```
tokens/type.resolver.json    the script modifier: latin, arabic
tokens/latin.tokens.json
tokens/arabic.tokens.json
tokens/space.tokens.json     shared, named by flow and not by left and right
scripts/                     a small resolver and the CSS build
dist/type.css                the result
```

The token files pass the published 2025.10 JSON schemas and build with [Terrazzo](https://terrazzo.app) as well. The resolver in `scripts/` covers only what these files need.

## Known limits

- An Arabic phrase inside a Latin line keeps the size of that line, so it looks slightly small.
- Only Naskh-style text faces are considered. Nastaliq needs far more line height.
- Persian and Urdu are not covered yet.

## Background

The ranges for size, weight and line height come out of a conversation in the Design Tokens Community Group, [discussion #454](https://github.com/design-tokens/community-group/discussions/454). Thanks to @christoferpedrosanchezzuzunaga-eng and @Faker-Stack for the starting numbers.

Corrections are welcome, above all from people who read Arabic every day.

## Licence

Code and tokens: [MIT](LICENSE). Fonts in `demo/fonts`: [SIL Open Font License](demo/fonts/OFL.txt).
