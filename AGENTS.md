# NEXORA — Controle de Gastos

Single-file static PWA (pt-BR, BRL). Everything lives in `index.html` (HTML, CSS, and vanilla JS). There is **no build step, no package.json, no tests, no lint, and no CI**.

## Running
- Open `index.html` directly in a browser, or serve it with any static server (e.g. `python3 -m http.server`, `npx serve`). Prefer `http://localhost`: service workers and Firebase Auth popups need a secure context and can misbehave on `file://`.
- No install step. Firebase SDKs load from CDN (`www.gstatic.com/firebasejs/12.19.0`, pinned in `index.html`).

## Stack
- Firebase project `meu-financeiro-5c4f4`; config embedded in `index.html` (section `/* ===== FIREBASE ===== */`). Auth: email/password + Google. Firestore with offline persistence (`enablePersistence({synchronizeTabs:true})`).
- Collections: `users/{uid}/transactions/{txId}` and `users/{uid}/settings/config` (doc `config`).
- PWA: `sw.js` registers a cache-first shell (`nexora-shell-v2`). Shell assets: `index.html`, `manifest.json`, icons, logos, `favicon.svg`.

## Data contract — keep both sides in sync
`index.html` validation (`isValidTxRecord`, section `/* ===== DATE & FORMAT UTILITIES ===== */`) and `firestore.rules` (`/users/{userId}/transactions/{txId}`) must match. If you change a field, update both, then redeploy rules (`firebase deploy --only firestore:rules`):

- `id`: non-empty string, <= 40 chars
- `type`: `income` | `expense`
- `desc`: string, 1-80 chars
- `amount`: number, > 0 and <= 10,000,000
- `category`: string, 1-30 chars (built-ins: Salário, Alimentação, Transporte, Compras, Lazer, Casa, Estudos, Saúde, Assinaturas, Investimentos, Freelance, Outros)
- `date`: valid `YYYY-MM-DD`
- Optional: `recurring`, `recurringDone` (bool), `recurringSource` (string)

Settings doc stores: `budgets`, `customCategories`, `goal`, `darkMode`, `goals`.

## Local storage (offline cache / preferences)
`localStorage`: `financeiroV2` (transactions), `financeiroGoal`, `financeiroBudgets`, `financeiroCustomCategories`, `financeiroPrivacy`, `financeiroDark`, `financeiroNavCollapsed`. `sessionStorage`: `loginAttempts` (6 failed attempts → 15 min block).

## Verification
No test suite. Verify manually: open the app, sign in, add/edit/delete a transaction, confirm Firestore accepts writes, check the browser console for errors. Data portability: export/import JSON (`nexora.json`, version 5) and CSV from the UI.

## Repository hygiene
- `Meu-Financeiro(1).zip` is gitignored — never commit it. `Meu-Financeiro(1)/` is an empty leftover directory.
- Commit messages are in Portuguese.
- Git history mentions GitHub Pages structure; no CI/deploy workflow exists — deploys appear manual (serve the repo root).
