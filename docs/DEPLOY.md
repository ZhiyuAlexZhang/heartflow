# Shipping HeartFlow for Teachers

Status: set up 2026-12-10 with v0.7. This is how the app gets from this folder onto a teacher's iPad, and what is still between it and a product you could hand to strangers.

## 1. What "shipped" means here

HeartFlow is a web app that installs like an app. A teacher opens one link, adds it to the home screen, and from then on it opens full screen from an icon, works with no Wi-Fi, and updates itself. There is no App Store review and one codebase for laptop and iPad. Three pieces make that true, and all three are now in the repo:

- **Installable (PWA).** `vite.config.ts` generates the web manifest and a service worker. The icons are in `public/icons/`. Settings > 离线使用 has the install step for iPad Safari, Chrome and Edge.
- **Works offline.** The app shell and Xing's pictures (about 11 MB) are saved on first visit. Music is saved as it is played, and Settings > 下载音乐 fetches all of it ahead of class (about 125 MB). Fonts are bundled, so nothing depends on Google Fonts.
- **Releases by merging.** The workflow in `docs/github-pages-deploy.yml` checks the content, type-checks, builds and publishes on every change to `main`. It is written and ready but not switched on: installing a CI workflow is yours to do, and it is one command (below). A deploy never interrupts a class: an open app shows "有新版本" and updates when the teacher taps it.

## 2. First release (about ten minutes)

In Terminal, from `Desktop/HeartFlow/prototype`:

```bash
npm install                      # two new packages: the bundled font and the PWA plugin
npm run dev                      # look at it on http://localhost:5173
npm run check && npm run build   # the same checks CI runs

git checkout -b v0.7
mkdir -p .github/workflows && cp docs/github-pages-deploy.yml .github/workflows/deploy.yml   # switch on the deploy workflow
git add -A
git commit -m "v0.7: blue design system, Dec materials, offline app, Pages deploy"
git push -u origin v0.7
```

Then on GitHub:

1. **Settings > Pages > Build and deployment > Source: GitHub Actions.** One time only. Until now the site was published from the `gh-pages` branch by hand; after this switch that branch is no longer used and can be deleted.
2. Open a pull request from `v0.7` into `main`. The build runs on the pull request, so a broken build is caught before it can reach teachers.
3. Merge it. The deploy job publishes within a couple of minutes. The address is on the repository's Actions page and under Settings > Pages (for this repo it should be `https://zhiyualexzhang.github.io/heartflow/`).

Every release after that: change, commit, pull request, merge. Bump `version` in `package.json` when teachers should be able to tell versions apart; it shows in the sidebar and in Settings.

## 3. Getting it onto an iPad

1. Open the address in Safari.
2. Share button > 添加到主屏幕.
3. Open HeartFlow from the home screen, go to 设置 > 下载音乐 > 下载全部 while on Wi-Fi.

After step 3 the iPad can teach a full class in airplane mode. On a Mac or PC, Chrome and Edge show an install button in the address bar, and Settings has an 安装 button.

## 4. Decide before sharing the link widely

**The published site is public.** GitHub Pages serves to anyone who has the address, even from a private repository, unless the account is on GitHub Enterprise Cloud. The app carries Xing's recordings and artwork (版权所有 © Musixing LLC). What is in place: `robots.txt` and a `noindex` tag keep it out of search engines, and the address is not linked anywhere. That is fine for a pilot with Xing's own teachers. It is not access control.

Publishing from a private repository also needs a paid GitHub plan (Pro or Team). On the free plan the repository itself has to be public, which would expose every audio file in it.

When the link goes beyond the pilot, put a sign-in in front of it. Two routes, both keep GitHub as the source of truth:

| Route | What teachers see | Cost | Work |
|---|---|---|---|
| Cloudflare Pages + Cloudflare Access | A one-time email code, then the app | Free up to 50 people | Connect the repo in Cloudflare (build command `npm run build`, output `dist`), add an Access policy listing teacher emails. About an hour. Nothing in the code changes, because the build uses relative paths. |
| Accounts in the app (Supabase) | Sign in inside HeartFlow | Free tier is enough for a pilot | Real work: auth, and audio moved to private storage with signed URLs. This is the v0.5 plan and also what lesson-plan sync needs. |

**Mainland China.** `github.io` and Cloudflare's free network are slow or unreachable there. If Xing's teachers are in China, the pilot needs a host inside China (which needs an ICP filing) or a CDN with China delivery. Offline mode softens this: a teacher who gets through the first download once does not need the network again until the next update.

## 5. Limits worth knowing

- GitHub Pages: 1 GB per site, about 100 GB of traffic a month. The built site is about 140 MB, so a full download by one teacher is about 0.14 GB. Fine for dozens of teachers, not for thousands.
- Git keeps every version of every audio file forever. Re-importing a WAV adds its size to the repository again. Past a few hundred MB, move audio out of Git (Cloudflare R2, as in the v0.5 plan) and keep only code and pictures here.
- iPad Safari may clear a web app's saved data if it has not been opened for several weeks. The app asks for persistent storage when the teacher downloads; reopening it once a week is enough. A teacher who has been away should press 下载全部 again before class.

## 6. Housekeeping in the repo (optional, five minutes)

The root still tracks the first prototype's files, which nothing uses: `audio/`, `img/`, `_unused/`, `publish/`, and two `*.tsbuildinfo` files. Removing them from Git keeps the repository honest about what ships:

```bash
git rm -r --cached audio img _unused publish tsconfig.app.tsbuildinfo tsconfig.node.tsbuildinfo
git commit -m "Stop tracking the first prototype's files"
```

`--cached` leaves the files on disk. The folder is still called `prototype`; renaming it to `app` is safe whenever you like.

## 7. What is still between this and a product for strangers

In rough order of value:

1. **Access control** (section 4). The only item that blocks sharing more widely.
2. **Accounts and sync**, so a teacher's settings and lesson plans follow them from laptop to iPad.
3. **Knowing when it breaks.** Error reporting (Sentry's free tier) and privacy-friendly usage counts, so you learn that a file failed to load before a teacher tells you.
4. **A real address.** A custom domain on Pages or Cloudflare is a DNS record and a setting.
5. **App Store presence**, only if a school asks for it. The same build wraps with Capacitor; it buys discoverability and costs review cycles.
