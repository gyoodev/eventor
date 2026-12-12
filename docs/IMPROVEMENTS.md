# Eventor — Подобрения, сигурност и продуктов roadmap

_Дата: 12 декември 2026 г._

Този документ описва направените промени в кода, откритите и вече затворени
уязвимости, оставащите рискове, оптимизациите за производителност и план за
модернизация на UI/UX и нови функции.

---

## 1. Резюме

Проектът беше одитиран по три оси: **сигурност**, **производителност** и
**визуален/продуктов опит**. Направени са реални промени, а не само препоръки:

| Област | Преди | След |
| --- | --- | --- |
| Вход без парола | Възможен при локално намерен имейл | Премахнат напълно |
| Авто-админ по имейл | `email.includes('admin')` дава ADMIN | Премахнато |
| Роля в localStorage | Можеше да се редактира и да отвори админ панел | Админ панелът проверява ролята в Firestore |
| Firestore правила | Широк достъп, самоповишаване на роли | Deny-by-default, без self-promotion |
| PayPal тайна | `paypalSecret` в клиента и в админ UI | Премахнат от клиента |
| Нови бизнеси | Сами си даваха `verified: true`, `rating: 5.0` | Стартират с `verified: false`, `rating: 0` |
| Сигурност на HTTP | Липсваха headers | HSTS, CSP, X-Frame-Options, nosniff, COOP и др. |
| Build | ~8 мин, тежки начални чънкове | ~1,5 мин (кеширан), wizard и PDF/chard отделно |
| Дизайн | Дублирани шрифтове, CDN икони, липсващи utility класове | Локални икони, design tokens, glass/aurora, motion-reduce |

---

## 2. Сигурност

### 2.1. Критични уязвимости — поправени

1. **Вход без парола (account takeover).**
   При неуспешен Firebase login кодът търсеше локален потребител само по имейл
   и го логваше. Това позволяваше вход в чужд профил без парола.
   → Премахнато; при грешка се връща само общо съобщение.

2. **Автоматичен ADMIN по имейл.**
   Ако имейлът съдържаше `admin`, профилът получаваше роля `ADMIN`.
   → Премахнато; ролята идва единствено от `users/{uid}.role` или custom claim.

3. **Самоповишаване на роли във Firestore.**
   Клиентът можеше да запише `role: 'ADMIN'` в собствения си документ.
   → Правилата позволяват само `CUSTOMER → BUSINESS_OWNER`; `ADMIN` е забранен.

4. **Непозащитени `/admin/*` маршрути.**
   Всеки можеше да отвори админ страниците визуално.
   → Добавен е `AdminProtectedRoute`, който чете ролята от Firestore преди render.

5. **Фалшиво самоодобрение на бизнеси.**
   Onboarding-ът създаваше бизнес с `verified: true`, `rating: 5.0`,
   `reviewCount: 1` и `subscriptionTier: 'Pro'`.
   → Новите профили стартират непроверени и без рейтинг; доверието се печели.

6. **PayPal тайна в браузъра.**
   `paypalSecret` се съхраняваше в default настройки и се показваше в админ UI.
   → Премахнат от типове, defaults и UI; остава само `VITE_PAYPAL_CLIENT_ID`.

7. **Plaintext session cookie.**
   Потребителският профил се пазеше в четим от JS cookie.
   → Премахнат; остават `localStorage`/`sessionStorage` само за UX кеш.

8. **Липсващи security headers и индекси.**
   → `firebase.json` и `vercel.json` са с пълен набор headers; добавен е
   `firestore.indexes.json`, който преди липсваше.

### 2.2. Как работят новите Firestore правила

- **Deny by default** — последният `match /{document=**}` е `if false`.
- **Роли** — `ADMIN` не може да се самозадава; `BUSINESS_OWNER` е единственият
  разрешен self-upgrade.
- **Доверие** — `verified`, `featured`, `rating`, `reviewCount` и
  `organizationId` са immutable за собственика на бизнеса.
- **Финанси** — `transactions` и `auditLogs` са само за админ/сървър.
- **Отзиви** — изискват реален `bookingId`, който принадлежи на автора, плюс
  `customerId == request.auth.uid`.
- **KYC** — `verificationApplications.userId` трябва да е текущият потребител;
  статусът не може да се самопроменя на `APPROVED`.

### 2.3. Оставащи рискове (важно)

| Риск | Защо е риск | Препоръка |
| --- | --- | --- |
| PayPal потокът е симулация | `createOrder`/`captureOrder` връщат `COMPLETED` без реален API | Сървърна функция за create/capture + webhook verification |
| Няма Firebase App Check | API-то е публично и може да се вика извън приложението | Включете App Check (reCAPTCHA v3 / Enterprise) |
| Няма MFA за админи | Една парола е слаба защита за админ | Firebase MFA + custom claims |
| Ролята се чете от клиентски Firestore документ | По-бавно и зависи от правила | Custom claims за `admin` + правила по token |
| Няма тестове на правилата | Регресия е възможна при промяна | `@firebase/rules-unit-testing` в CI |
| Няма Storage rules | Качване на файлове може да е по-широко от нужно | `storage.rules` с owner checks и лимити |
| localStorage кеш на профила | Може да се подправи за UI, но не и за данни | Остава OK, стига всички записи да минават през правилата |
| Няма rate limiting на клиентски действия | Спам запитвания/отзиви | App Check + сървърни throttles |

> Firebase Web API key е публичен по дизайн. Той не е тайна и не трябва да се
> „крие“, но **трябва** да е ограничен чрез App Check и правила.

### 2.4. Deployment на правилата

```bash
firebase deploy --only firestore:rules,firestore:indexes
```

След промяна на правилата винаги пускайте тестове с емулатора:

```bash
firebase emulators:start --only firestore
```

---

## 3. Производителност

### 3.1. Направено

- **Lazy loading** на всички страници чрез общ helper `lazyNamed` (без 10
  еднакви wrapper компонента).
- **EventWizardModal** вече се зарежда само при първо отваряне.
- **Шрифтове** — премахнат дублиращият `@import` от CSS; остава един `<link>`
  с `preconnect` в `index.html`.
- **Bootstrap Icons** — вече се бъндълват локално от `node_modules`, без
  CDN заявка и без блокиращ CSS import.
- **Изображения** — добавени `decoding="async"`, `fetchPriority="high"` за
  hero, размери срещу layout shift.
- **CSS** — нови utility класове: `.content-auto` (`content-visibility: auto`),
  `.no-scrollbar`, `.skeleton`, `.img-cover`.
- **Vite** — `target: 'es2020'`, `cssCodeSplit`, разделени vendor чънкове.
- **ErrorBoundary** — една счупена страница не блокира цялото приложение.

### 3.2. Резултати от build

```
преди: ~8 мин
след:  ~1 мин 36 с (с кеш)
```

Основни чънкове:

| Chunk | Размер | Gzip |
| --- | --- | --- |
| firebase-vendor | 699.85 kB | 172.86 kB |
| pdf-vendor | 593.03 kB | 177.10 kB |
| chart-vendor | 422.19 kB | 112.70 kB |
| index (app) | 215.08 kB | 56.29 kB |
| CSS | 268.67 kB | 39.45 kB |

### 3.3. Следващи оптимизации

1. **Firebase modular imports** — проверка дали не се внася цял SDK; при нужда
   използвайте само `firebase/auth`, `firebase/firestore` и tree-shaking.
2. **PDF и charts** — зареждайте `jspdf`/`html2canvas`/`recharts` само в
   съответните модали (вече са отделни чънкове, но може да са `import()`
   вътре в handler).
3. **Service worker / PWA** — кеширане на shell + offline страници.
4. **Виртуализация** на дълги списъци (react-window) в admin/browse.
5. **Image CDN** — `srcset`/`sizes` и AVIF/WebP варианти.
6. **Self-host fonts** — премахва трета страна и подобрява LCP.
7. **Route preloading** — `prefetch` на вероятния следващ маршрут.
8. **Bundle analyzer** — `rollup-plugin-visualizer` за проследяване на ръста.

---

## 4. UI/UX модернизация

### 4.1. Направено

- Централизирани design tokens: сенки, радиуси, easing, focus ring.
- `.glass-panel` / `.glass-panel-dark` за модерни повърхности.
- `.aurora-bg` + `.noise-overlay` за меки ambient фонове.
- `.hover-lift`, `.pressable` за фина интеракция.
- `.skeleton` за loading състояния вместо празни екрани.
- Глобален `:focus-visible` ring и skip-to-content линк.
- `prefers-reduced-motion` — всички анимации се изключват при нужда.
- `text-balance` / `text-pretty` за по-добри заглавия.
- Подобрени meta/OG/theme-color и анти-flash фон в `index.html`.

### 4.2. Редактируем глобален интерфейс (Site Content CMS)

- **Поправено невидимо лого.** `EventorLogo` използваше `dark:text-white`, а
  Tailwind v4 прилага `dark:` през `prefers-color-scheme`. На устройство с
  тъмна тема текстът ставаше бял върху белия navbar. Вече няма `dark:`
  варианти; логото е с фиксирани цветове, а градиентният акцент има солиден
  fallback, ако `background-clip: text` не се поддържа.
- **Нов превключвател на език.** Старият двубутонен дизайн е заменен с компактен
  контрол с глобус, знаме, код на езика и анимиран dropdown; има и pill
  вариант за мобилното меню и профила, плюс light вариант за тъмния футър.
  Напълно достъпен (`aria-haspopup`, `aria-expanded`, `menuitemradio`,
  Escape и click-outside).
- **Editable лента с обяви** над менюто: текст BG/EN, CTA линк, стил
  (gradient/dark/light), възможност за затваряне и глобално изключване.
- **Editable навигация.** Заглавията на трите dropdown групи, популярните
  градове и CTA картата в мега менюто се редактират от админа. Групите могат
  да се скриват, а елементите на менюто — да се подреждат с up/down бутони
  (записва се нов `order` за всяка група).
- **Изцяло редактируем футър.** Бранд описание, статус, имейл, телефон и
  работно време; произволен брой колони (линкове или автоматични категории);
  всеки линк с BG/EN текст, URL, икона, видимост и подредба; социални мрежи;
  trust плочки с избор на икона; правни линкове, copyright с `{year}` и
  credit за разработчика. Блокът с бюлетина също е editable (текстове,
  placeholder, бутон, success и legal редове).
- **Единен admin екран** `/admin/content` с табове „Бранд & Лента“,
  „Навигация“, „Бюлетин“ и „Футър“, preview на логото, индикатор за
  незапазени промени, discard и reset към фабрични стойности.
- **Синхронизация.** Съдържанието се пази в `localStorage` (`ep_site_content`)
  и във Firestore `settings/siteContent`; има realtime listener, така че
  промените от един админ се виждат веднага при всички. Правилата позволяват
  публично четене и запис само за админ.

### 4.3. Следващи стъпки

1. **Единна компонентна библиотека** — извадете Button, Card, Input, Badge,
   Modal в `src/components/ui/` с варианти (`primary`, `secondary`, `ghost`,
   `danger`, размери, loading state).
2. **Дизайн на табове и таблици** — sticky headers, сортиране, empty states.
3. **Микро-анимации** — само на ключови места (hero, modal, toast), за да не
   се разсейва потребителят.
4. **Dark mode** — подгответе токените (`--ep-*`) и постепенно заменете
   hardcoded `slate/white` класове; не е нужно да е наведнъж.
5. **Accessibility** — контраст ≥ 4.5:1, aria-labels на иконите-бутони,
   клавиатурна навигация в modals и dropdowns.
6. **Mobile-first** — проверка на 360 px, safe-area insets, touch targets ≥ 44 px.
7. **Consistent empty/error/loading** — единни илюстрации и текстове.

---

## 5. Нови функции — предложения

### Висок приоритет (висока стойност / средно усилие)

1. **Реален escrow + сървърен PayPal**
   Create/capture на сървър, webhook, автоматично освобождаване на средства
   след потвърдено събитие. Това е най-важната липсваща бизнес функция.

2. **Instant Booking & депозит**
   Позволете на изпълнителите да включат „резервирай веднага“ с капаро.
   Намалява времето до сделка и увеличава конверсията.

3. **Smart matching на запитвания**
   При ново RFQ показвайте на изпълнителите само релевантни запитвания по
   категория, град, бюджет и дата; добавете lead score.

4. **Календарна синхронизация**
   Google/Outlook export на блокирани дати и резервации; намалява двойните
   резервации.

5. **PWA + push известия**
   Оферти, съобщения и напомняния за събития. Много по-висока ангажираност
   от имейл.

### Среден приоритет

6. **AI Event Planner / бюджетен асистент**
   Въвеждате тип, гости, град и бюджет → генериран план с категории и
   реалистични диапазони. Може да работи с правила + LLM само за текста.

7. **Verified reviews с доказателство**
   Снимки от събитието и „verified booking“ badge; борба с фалшиви отзиви.

8. **Saved searches & alerts**
   „Фотографи в Пловдив до 2000 лв.“ → имейл/push при нов резултат.

9. **Referral програма**
   Покани приятел → кредит за двете страни. Ниска цена за привличане.

10. **Contract e-signature**
    Генериране на договор от оферта + подпис (DocuSign/власна реализация).

### По-дългосрочни

11. **Vendor CRM и автоматизации**
    Шаблони за оферти, follow-up напомняния, lead pipeline.
12. **Многоезично SEO**
    Отделни URL-и и hreflang за BG/EN; структурирани данни за бизнеси.
13. **Trust & Safety център**
    KYC, модерация на снимки, report/block, fraud scoring.
14. **Аналитика за изпълнители**
    Funnel: прегледи → запитвания → оферти → резервации; benchmark по категория.
15. **Мобилно приложение**
    React Native/Expo само ако PWA не покрива нуждите; иначе PWA е по-бързо.

---

## 6. План 30 / 60 / 90 дни

### Първите 30 дни

- Сървърен PayPal + webhook + escrow логика.
- App Check и Storage rules.
- Тестове на Firestore правилата в CI.
- MFA за админи + custom claims.
- PWA manifest + basic offline.

### 60 дни

- Instant booking с депозит.
- Календарна синхронизация.
- Единна UI компонентна библиотека.
- Saved searches + push известия.
- Lighthouse ≥ 90 за Performance/Accessibility на ключови страници.

### 90 дни

- AI planner (beta).
- Referral програма.
- Contract e-signature.
- Разширена аналитика за изпълнители.
- Постепенен dark mode и пълна a11y проверка.

---

## 7. Как да стартирате

```bash
npm install
npm run dev
```

За production:

```bash
npm run build
npm run preview
```

Задължителни environment променливи (`.env.local`):

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_PAYPAL_CLIENT_ID=...
VITE_PAYPAL_CURRENCY=EUR
VITE_PAYPAL_ENVIRONMENT=sandbox
```

> `PAYPAL_CLIENT_SECRET` **не** се слага във frontend env. Той живее само в
> сървърната среда (Vercel/Firebase Functions).

---

## 8. Чеклист преди production

- [ ] Firestore правилата са deploy-нати и тествани в emulator.
- [ ] Storage правила са добавени и тествани.
- [ ] App Check е включен за Firestore/Auth/Storage.
- [ ] Админ акаунтите имат custom claim `admin: true`.
- [ ] PayPal capture минава през сървър и webhook.
- [ ] CSP не блокира реалните домейни (проверка в browser console).
- [ ] Lighthouse и axe без критични грешки.
- [ ] Тестове за login/register/reset и admin guard.
- [ ] Backup/export стратегия за Firestore.
- [ ] Мониторинг на грешки (Sentry или Firebase Crashlytics за web).

---

## 9. Променени файлове (обобщено)

- `firestore.rules` — нови deny-by-default правила.
- `firestore.indexes.json` — добавени индекси.
- `firebase.json`, `vercel.json` — security headers и cache.
- `src/services/storageService.ts` — премахнати bypass-и, reset email,
  admin verification, safe roles, review/verification ownership.
- `src/services/paypalService.ts` — env-only config, ясна simulation бележка.
- `src/pages/public/AuthPages.tsx` — реален reset, 8+ символа, autocomplete.
- `src/pages/business/BusinessOnboardingPage.tsx` — без self-verification.
- `src/App.tsx` — admin guard, lazy helper, ErrorBoundary, skip link,
  `/forgot-password`.
- `src/components/admin/AdminProtectedRoute.tsx` — нов guard.
- `src/components/common/ErrorBoundary.tsx` — нов error boundary.
- `src/styles/tailwind.css` — design tokens и modern utilities.
- `src/pages/public/HomePage.tsx` — lazy wizard, image hints.
- `index.html` — meta/OG/theme-color, anti-flash.
- `src/main.tsx` — локални Bootstrap Icons.
- `vite.config.ts` — build target и CSS split.
- `src/types/index.ts` — `customerId`, `userId`, без `paypalSecret`;
  добавени `SiteContent`, `FooterContent`, `SiteLink`, `SocialLink` и др.
- `src/pages/admin/AdminSettingsPage.tsx` — премахнат secret input.
- `src/services/siteContentDefaults.ts` — нови defaults и merge за CMS.
- `src/services/storageService.ts` — `getSiteContent` / `saveSiteContent` /
  `resetSiteContent`, `moveNavMenuItem`, realtime sync за `navMenu` и
  `settings/siteContent`.
- `src/components/common/EventorLogo.tsx` — поправено невидимо лого и
  editable бранд части.
- `src/components/common/LanguageSwitcher.tsx` — нов модерен превключвател.
- `src/components/common/AnnouncementBar.tsx` — нова editable лента.
- `src/components/common/Footer.tsx` — изцяло CMS-driven футър.
- `src/components/common/SiteIcon.tsx` — icon registry + social SVG glyphs.
- `src/components/common/Navbar.tsx` — CMS групи, градове, CTA и нов езиков
  контрол.
- `src/pages/admin/AdminContentPage.tsx` — нов Site Content CMS екран.
- `src/pages/admin/AdminCategoriesPage.tsx` — reorder на менюто.
- `src/components/admin/AdminSidebar.tsx` — нов линк към `/admin/content`.
- `src/App.tsx` — announcement bar и `/admin/content` маршрут.
