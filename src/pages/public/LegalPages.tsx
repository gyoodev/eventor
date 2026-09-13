import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import {
  ShieldCheck,
  FileText,
  Lock,
  Cookie,
  CheckCircle2,
  AlertCircle,
  Clock,
  Printer,
  Scale,
  Building2,
  Mail,
  Phone,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Sliders,
  Check,
  RotateCcw,
} from 'lucide-react';

/* =========================================================================
   1. TERMS & CONDITIONS PAGE (/terms, /conditions)
   ========================================================================= */

export const TermsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [activeSection, setActiveSection] = useState<string>('intro');

  const sections = [
    { id: 'intro', titleBg: '1. Въведение и приемане', titleEn: '1. Introduction & Acceptance' },
    { id: 'roles', titleBg: '2. Потребителски профили и роли', titleEn: '2. Accounts & User Roles' },
    { id: 'rfq', titleBg: '3. Запитвания, оферти и договори', titleEn: '3. Requests, Quotes & Contracts' },
    { id: 'escrow', titleBg: '4. Финансов модел и 20% капаро', titleEn: '4. Financial Model & 20% Deposit' },
    { id: 'vendors', titleBg: '5. Задължения на Изпълнителите', titleEn: '5. Provider Standards & Obligations' },
    { id: 'cancellation', titleBg: '6. Анулации и възстановявания', titleEn: '6. Cancellations & Refunds' },
    { id: 'ip', titleBg: '7. Авторски права и съдържание', titleEn: '7. Intellectual Property & Reviews' },
    { id: 'liability', titleBg: '8. Ограничаване на отговорността', titleEn: '8. Limitation of Liability' },
    { id: 'law', titleBg: '9. Приложимо право и спорове', titleEn: '9. Dispute Resolution & Bulgarian Law' },
    { id: 'contact', titleBg: '10. Изменения и правен контакт', titleEn: '10. Amendments & Legal Contact' },
  ];

  const handlePrint = () => {
    window.print();
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 pb-24">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Breadcrumb & Meta */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Link to="/" className="hover:text-cyan-600 transition-colors">
              {isBg ? 'Начало' : 'Home'}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-800 font-bold">
              {isBg ? 'Общи условия' : 'Terms & Conditions'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-xs">
              <Clock className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isBg ? 'Последна актуализация: 13 септември 2026' : 'Last Updated: September 13, 2026'}</span>
            </span>
            <button
              onClick={handlePrint}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 shadow-xs transition-colors cursor-pointer print:hidden"
              title={isBg ? 'Принтирай документа' : 'Print Document'}
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>{isBg ? 'Печат' : 'Print'}</span>
            </button>
          </div>
        </div>

        {/* Header Hero */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
          
          <div className="max-w-3xl relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-100 text-cyan-800 mb-4">
              <Scale className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isBg ? 'Правна документация' : 'Legal Documentation'}</span>
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight mb-4">
              {isBg ? 'Общи Условия за Ползване' : 'Terms & Conditions of Service'}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
              {isBg
                ? 'Настоящите Общи условия уреждат правилата за използване на платформата Eventor (достъпна на www.eventor.bg), правата и задълженията на организаторите на събития (Клиенти) и доставчиците на услуги (Изпълнители).'
                : 'These Terms of Service govern your access to and use of the Eventor marketplace platform, delineating the binding legal agreements between event planners/hosts (Clients) and professional vendors (Providers).'}
            </p>

            {/* Quick Summary Bento Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
              <div className="p-3.5 rounded-2xl bg-cyan-50/50 border border-cyan-100 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="block text-slate-900 font-bold mb-0.5">
                    {isBg ? '20% Ескроу Защита' : '20% Escrow Protection'}
                  </strong>
                  <span className="text-slate-600">
                    {isBg ? 'Капарото се задържа сигурно през PayPal до потвърждение.' : 'Deposits are held safely via PayPal until confirmation.'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="block text-slate-900 font-bold mb-0.5">
                    {isBg ? 'Проверени Профили' : 'Verified Professionals'}
                  </strong>
                  <span className="text-slate-600">
                    {isBg ? 'Ръчна валидация на ЕИК, застраховки и портфолио.' : 'Manual compliance checks of national company IDs & insurance.'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-100 flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="block text-slate-900 font-bold mb-0.5">
                    {isBg ? 'Реални Клиентски Отзиви' : '100% Genuine Reviews'}
                  </strong>
                  <span className="text-slate-600">
                    {isBg ? 'Само клиенти с платена резервация могат да дават оценка.' : 'Only clients with finalized, paid bookings can submit ratings.'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Layout: Sidebar Table of Contents + Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Table of Contents (Desktop) */}
          <div className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Съдържание на документа' : 'Table of Contents'}</span>
              </h3>
              <nav className="space-y-1">
                {sections.map((sec) => (
                  <button
                    key={sec.id}
                    onClick={() => scrollToSection(sec.id)}
                    className={`w-full text-left text-xs font-semibold px-3 py-2 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                      activeSection === sec.id
                        ? 'bg-cyan-50 text-cyan-800 font-bold border border-cyan-200/70 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span>{isBg ? sec.titleBg : sec.titleEn}</span>
                    {activeSection === sec.id && <ChevronRight className="w-3.5 h-3.5 text-cyan-600" />}
                  </button>
                ))}
              </nav>

              <div className="mt-6 pt-5 border-t border-slate-100">
                <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/60 text-xs text-slate-600">
                  <p className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-cyan-600" />
                    <span>{isBg ? 'Въпроси относно условията?' : 'Questions on our terms?'}</span>
                  </p>
                  <p className="mb-2 text-[11px] leading-relaxed">
                    {isBg
                      ? 'Нашият правен отдел е на ваше разположение за консултации.'
                      : 'Our legal department is available for consultations and clarifications.'}
                  </p>
                  <a
                    href="mailto:legal@eventor.bg"
                    className="font-bold text-cyan-600 hover:underline flex items-center gap-1"
                  >
                    <span>legal@eventor.bg</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Legal Text Articles */}
          <div className="lg:col-span-8 space-y-8">
            {/* Section 1 */}
            <article id="intro" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '1. Въведение и приемане на условията' : '1. Introduction & Acceptance of Terms'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? '1.1. Добре дошли в Eventor! Настоящите Общи условия представляват правнообвързващо споразумение между Вас (независимо дали действате като физическо лице, потребител, търговец или упълномощен представител на юридическо лице) и „Евентор Технолоджис“ ЕООД, ЕИК 207819234, със седалище и адрес на управление: гр. София, бул. „България“ 102, наричано по-долу „Eventor“, „Платформата“ или „Администраторът“.'
                    : '1.1. Welcome to Eventor. These Terms and Conditions constitute a legally binding agreement between you (whether acting individually as a customer, host, sole trader, or representative of a registered business) and "Eventor Technologies" Ltd, UIC 207819234, Sofia, Bulgaria, hereinafter referred to as "Eventor", "the Platform", or "We".'}
                </p>
                <p>
                  {isBg
                    ? '1.2. С посещението на сайта, регистрацията на потребителски профил, изпращането на запитване за събитие (RFQ), предоставянето на оферта или извършването на плащане, Вие изрично декларирате, че сте запознати с тези Общи условия, приемате ги изцяло и се задължавате да ги спазвате.'
                    : '1.2. By accessing the Website, creating an account, publishing an event request, transmitting an offer, or executing deposit payments, you expressly warrant that you have read, understood, and consented to these Terms in full.'}
                </p>
                <p>
                  {isBg
                    ? '1.3. Ако не сте съгласни с някоя от клаузите, моля незабавно да преустановите използването на услугите на Eventor.'
                    : '1.3. If you do not agree with any provision herein, you must immediately discontinue using the Eventor marketplace platform.'}
                </p>
              </div>
            </article>

            {/* Section 2 */}
            <article id="roles" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '2. Потребителски профили и роли в платформата' : '2. User Accounts & Roles'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? '2.1. Платформата поддържа две основни категории регистрирани потребители:'
                    : '2.1. The Platform facilitates interactions across two distinct primary user roles:'}
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    <strong>{isBg ? 'Клиент / Организатор (Host / Customer):' : 'Host / Client:'}</strong>{' '}
                    {isBg
                      ? 'Физическо или юридическо лице, което създава работни пространства за събития, публикува параметри за необходими услуги и резервира Изпълнители.'
                      : 'Individuals or corporate planners who establish event workspaces, publish requirements, and book service vendors.'}
                  </li>
                  <li>
                    <strong>{isBg ? 'Изпълнител / Партньор (Business / Provider):' : 'Business Provider / Vendor:'}</strong>{' '}
                    {isBg
                      ? 'Професионалисти, независими артисти, агенции или компании (фотографи, DJ, кетъринг компании, локации, декоратори), които предлагат услуги чрез портфолио, пакети и персонални оферти.'
                      : 'Photographers, musicians, catering firms, venues, and event decor specialists submitting proposals and executing verified bookings.'}
                  </li>
                </ul>
                <p>
                  {isBg
                    ? '2.2. Потребителят носи пълна отговорност за конфиденциалността на паролата си и за всички действия, извършени през неговия профил. Забранява се предоставянето на достъп до профила на трети неоторизирани лица.'
                    : '2.2. Users are strictly responsible for maintaining account credential confidentiality. Transferring or sharing access with unauthorized third parties is prohibited.'}
                </p>
              </div>
            </article>

            {/* Section 3 */}
            <article id="rfq" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '3. Запитвания, оферти и сключване на договори' : '3. Requests, Quotes & Contracting'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? '3.1. Eventor предоставя технологична платформа за откриване, комуникация и координация между Клиенти и Изпълнители. Eventor НЕ е страна по крайния договор за изпълнение на физическата услуга (напр. самото фотографиране, музикално озвучаване или кетъринг обслужване).'
                    : '3.1. Eventor operates solely as an online facilitator and technological marketplace. Eventor is not an employer, direct contractor, or supplier of the physical event services arranged through the platform.'}
                </p>
                <p>
                  {isBg
                    ? '3.2. Офертата, изпратена от Изпълнител през системата, представлява обвързващо търговско предложение за посочения срок на валидност, обхват на услугите и крайна цена.'
                    : '3.2. A quote submitted by a Provider via Eventor constitutes a legally binding proposal specifying deliverables, timeline, expiration date, and total contract price.'}
                </p>
                <p>
                  {isBg
                    ? '3.3. Приемането на офертата от страна на Клиента се счита за завършено при заплащане на изискуемото 20% капаро през платформата.'
                    : '3.3. Mutual contract execution occurs upon the Client formally accepting the quote and remitting the 20% commitment deposit through Eventor.'}
                </p>
              </div>
            </article>

            {/* Section 4 */}
            <article id="escrow" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '4. Финансов модел, 20% капаро и ескроу защита' : '4. Financial Architecture & 20% Deposit Escrow'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <div className="p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200 text-cyan-950 font-medium">
                  {isBg
                    ? 'Важно: Всички плащания на капаро в Eventor се осъществяват през сертифицирани шлюзове на PayPal с 256-битово криптиране и защита на купувача.'
                    : 'Notice: All deposit transactions within Eventor are channeled exclusively through PCI-DSS certified PayPal gateways featuring 256-bit encryption and Buyer Protection.'}
                </div>
                <p>
                  {isBg
                    ? '4.1. За да гарантира сигурността на двете страни, Eventor прилага модел на задържано капаро (Escrow). Клиентът заплаща 20% от общата стойност на потвърдената оферта в момента на резервацията.'
                    : '4.1. To safeguard both parties against no-shows and unauthorized cancellations, a 20% escrow deposit is collected at the moment of reservation.'}
                </p>
                <p>
                  {isBg
                    ? '4.2. Остатъкът от 80% от договорената сума се изплаща от Клиента на Изпълнителя директно в деня на събитието или по предварително уговорен в офертата индивидуален график (банков превод или на място).'
                    : '4.2. The remaining 80% balance is settled directly between Client and Provider on the day of the event or according to mutually agreed milestones set within the quote.'}
                </p>
                <p>
                  {isBg
                    ? '4.3. Eventor не начислява скрити такси на крайните клиенти за пускане на запитвания или разглеждане на профили.'
                    : '4.3. Eventor does not assess hidden commissions or fees to clients searching for vendors or publishing event requests.'}
                </p>
              </div>
            </article>

            {/* Section 5 */}
            <article id="vendors" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '5. Стандарти за качество и задължения на Изпълнителите' : '5. Quality Standards & Provider Obligations'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? '5.1. Всеки Изпълнител в Eventor гарантира, че притежава необходимите правни лицензи, техническо оборудване, професионални умения и капацитет да осъществи заявените услуги в пълен обем и качество.'
                    : '5.1. All registered vendors warrant that they hold valid trade certifications, equipment, insurance, and professional qualifications necessary to execute agreed services.'}
                </p>
                <p>
                  {isBg
                    ? '5.2. Изпълнителите със значка „✓ Потвърден Партньор“ са преминали документална верификация от администраторите на Eventor (проверка на ЕИК/БУЛСТАТ в Търговския регистър, валидност на фирмата и реални препоръки).'
                    : '5.2. Providers bearing the "✓ Verified Partner" badge have undergone stringent compliance screening (BULSTAT validation, company good-standing, and portfolio authenticity).'}
                </p>
                <p>
                  {isBg
                    ? '5.3. Забранява се заобикалянето на платформата (Off-platform deal steering) с цел избягване на правилата за сигурност при активни запитвания.'
                    : '5.3. Circumventing the platform or soliciting offline cash settlements to evade safety protocols on active requests is grounds for immediate account suspension.'}
                </p>
              </div>
            </article>

            {/* Section 6 */}
            <article id="cancellation" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '6. Политика за отмяна, анулации и възстановявания' : '6. Cancellations & Refund Policies'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? '6.1. Отмяна от страна на Изпълнителя: В случай че Изпълнител отмени потвърдена резервация поради непреодолима сила или друга причина, Клиентът получава 100% ПЪЛНО ВЪЗСТАНОВЯВАНЕ на платеното капаро в рамките на 3 работни дни, а екипът на Eventor Concierge оказва спешно безплатно съдействие за намиране на алтернативен изпълнител.'
                    : '6.1. Provider-Initiated Cancellation: If a vendor cancels a confirmed booking, the Client receives an immediate 100% deposit refund within 3 business days, paired with complimentary priority concierge rebooking assistance.'}
                </p>
                <p>
                  {isBg
                    ? '6.2. Отмяна от страна на Клиента:'
                    : '6.2. Client-Initiated Cancellation:'}
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    {isBg
                      ? 'При отмяна повече от 30 календарни дни преди събитието: Капарото се възстановява на 100% (минус минимална банкова/шлюзова такса за обработка до 3%).'
                      : 'More than 30 days prior to event: 100% deposit refund (less nominal payment gateway fee of up to 3%).'}
                  </li>
                  <li>
                    {isBg
                      ? 'При отмяна между 14 и 30 дни преди събитието: 50% възстановяване на капарото; останалите 50% се превеждат на изпълнителя за блокираната дата.'
                      : 'Between 14 and 30 days prior: 50% deposit refund; remaining 50% compensated to vendor for reserved calendar lock.'}
                  </li>
                  <li>
                    {isBg
                      ? 'При отмяна под 14 дни преди събитието: Капарото не се възстановява и се превежда като неустойка на изпълнителя.'
                      : 'Less than 14 days prior: Deposit is non-refundable and disbursed to provider as liquidated damages.'}
                  </li>
                </ul>
              </div>
            </article>

            {/* Section 7 */}
            <article id="ip" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '7. Авторски права, портфолио и клиентски отзиви' : '7. Intellectual Property & Reviews'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? '7.1. Всички снимки, видеа и материали, качени от Изпълнителите в техните профили, остават тяхна интелектуална собственост. Изпълнителят декларира, че притежава авторските права и съгласието на заснетите лица съгласно GDPR.'
                    : '7.1. Visual media and promotional assets uploaded by vendors remain their intellectual property. Providers warrant they hold appropriate copyrights and GDPR photography releases.'}
                </p>
                <p>
                  {isBg
                    ? '7.2. Системата за отзиви и оценки в Eventor е 100% автентична. Само клиенти с реално реализирани и платени резервации имат право да публикуват отзиви. Манипулиране на рейтинги или публикуване на фалшиви коментари води до незабавно заличаване на профила.'
                    : '7.2. Review integrity is strictly enforced. Only customers with completed reservations may author public reviews. Fraudulent or coerced reviews are purged with punitive account sanctions.'}
                </p>
              </div>
            </article>

            {/* Section 8 */}
            <article id="liability" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '8. Ограничаване на отговорността' : '8. Limitation of Liability'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? '8.1. До максималната степен, позволена от българското и европейското законодателство, Eventor не носи отговорност за преки или косвени вреди, пропуснати ползи или лични щети, произтичащи от действия или бездействия на трети страни по време на събитието.'
                    : '8.1. To the utmost extent permitted by applicable law, Eventor shall not be held liable for indirect, incidental, or consequential damages resulting from third-party vendor performance during private functions.'}
                </p>
                <p>
                  {isBg
                    ? '8.2. Общата финансова отговорност на Eventor към който и да е потребител във връзка с използването на платформата е ограничена до размера на таксите, получени от Eventor по съответната резервация.'
                    : "8.2. Eventor's aggregate liability under any dispute is strictly capped at the fee amount retained by the platform for the specific booking in dispute."}
                </p>
              </div>
            </article>

            {/* Section 9 */}
            <article id="law" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '9. Приложимо право и решаване на спорове' : '9. Dispute Resolution & Applicable Law'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? '9.1. Настоящите Общи условия се подчиняват и тълкуват в пълно съответствие със законодателството на Република България и актовете на Европейския съюз.'
                    : '9.1. These Terms are governed by and construed in accordance with the substantive laws of the Republic of Bulgaria and European Union statutes.'}
                </p>
                <p>
                  {isBg
                    ? '9.2. Всички спорове се решават първо по пътя на доброволните преговори чрез Центъра за медиация на Eventor. В случай на непостигане на съгласие, спорът се отнася пред компетентния български съд в гр. София.'
                    : '9.2. Any disputes shall first be submitted to Eventor Concierge Mediation. If unresolved, disputes are subject to the exclusive jurisdiction of the competent courts in Sofia, Bulgaria.'}
                </p>
                <p>
                  {isBg
                    ? '9.3. Потребителите имат право да използват и Европейската платформа за онлайн решаване на спорове (ОРС): https://ec.europa.eu/consumers/odr.'
                    : '9.3. EU Consumers may additionally access the European Online Dispute Resolution (ODR) portal: https://ec.europa.eu/consumers/odr.'}
                </p>
              </div>
            </article>

            {/* Section 10 */}
            <article id="contact" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '10. Изменения и контакт с правния отдел' : '10. Amendments & Contact Details'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? '10.1. Eventor си запазва правото да актуализира настоящите условия при промяна в законодателството или функционалностите на платформата. Всички регистрирани потребители ще бъдат уведомени по имейл най-малко 14 дни преди влизането в сила на съществени промени.'
                    : '10.1. Eventor reserves the right to amend these Terms to reflect legislative changes or feature updates. Notice of material modifications will be delivered via email at least 14 days prior to taking effect.'}
                </p>
                
                <div className="mt-4 p-5 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs mb-2 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4 text-cyan-600" />
                      <span>{isBg ? 'Оператор на платформата' : 'Platform Operator'}</span>
                    </h4>
                    <p className="text-xs text-slate-600">
                      „Евентор Технолоджис“ ЕООД<br />
                      ЕИК: 207819234<br />
                      бул. „България“ 102, София, България
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900 text-xs mb-2 flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-cyan-600" />
                      <span>{isBg ? 'Директен контакт' : 'Direct Contacts'}</span>
                    </h4>
                    <p className="text-xs text-slate-600">
                      Имейл: <a href="mailto:legal@eventor.bg" className="text-cyan-600 font-bold hover:underline">legal@eventor.bg</a><br />
                      Телефон: <a href="tel:+35924930123" className="text-slate-800 font-bold hover:underline">+359 2 493 0123</a><br />
                      Пон - Пет: 09:00 - 18:00 ч.
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
};


/* =========================================================================
   2. PRIVACY POLICY PAGE (/privacy, /privacy-policy)
   ========================================================================= */

export const PrivacyPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [activeSection, setActiveSection] = useState<string>('controller');

  const sections = [
    { id: 'controller', titleBg: '1. Администратор на лични данни', titleEn: '1. Data Controller Details' },
    { id: 'data', titleBg: '2. Какви данни събираме', titleEn: '2. Categories of Data Collected' },
    { id: 'legal', titleBg: '3. Правни основания за обработване', titleEn: '3. Legal Grounds for Processing' },
    { id: 'purpose', titleBg: '4. Цели на обработването', titleEn: '4. Purposes of Processing' },
    { id: 'sharing', titleBg: '5. Споделяне с трети страни', titleEn: '5. Data Sharing & Third Parties' },
    { id: 'retention', titleBg: '6. Срокове за съхранение', titleEn: '6. Data Retention Timelines' },
    { id: 'security', titleBg: '7. Мерки за сигурност и криптиране', titleEn: '7. Technical & Security Measures' },
    { id: 'rights', titleBg: '8. Вашите права съгласно GDPR', titleEn: '8. Your Rights Under GDPR' },
    { id: 'dpo', titleBg: '9. Контакт с DPO и КЗЛД', titleEn: '9. DPO Contact & Supervisory Body' },
  ];

  const handlePrint = () => {
    window.print();
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 pb-24">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Breadcrumb & Meta */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Link to="/" className="hover:text-cyan-600 transition-colors">
              {isBg ? 'Начало' : 'Home'}
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-800 font-bold">
              {isBg ? 'Политика за поверителност' : 'Privacy Policy'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-xs">
              <Clock className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isBg ? 'Последна актуализация: 13 септември 2026' : 'Last Updated: September 13, 2026'}</span>
            </span>
            <button
              onClick={handlePrint}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 shadow-xs transition-colors cursor-pointer print:hidden"
              title={isBg ? 'Принтирай документа' : 'Print Document'}
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>{isBg ? 'Печат' : 'Print'}</span>
            </button>
          </div>
        </div>

        {/* Hero Banner */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

          <div className="max-w-3xl relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 mb-4">
              <Lock className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isBg ? 'GDPR Регламент (ЕС) 2016/679' : 'GDPR Compliance & Data Security'}</span>
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight mb-4">
              {isBg ? 'Политика за Поверителност' : 'Privacy & Data Protection Policy'}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-6">
              {isBg
                ? 'Вашата поверителност е от първостепенно значение за нас. Научете как Eventor защитава, съхранява и обработва Вашите лични данни в пълно съответствие с Общия регламент за защита на данните (GDPR) и Закона за защита на личните данни (ЗЗЛД).'
                : 'Your trust is our paramount priority. Learn how Eventor safeguards, processes, and respects your personal data in stringent compliance with EU Regulation 2016/679 (GDPR) and national data protection acts.'}
            </p>

            {/* Privacy Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="block text-slate-900 font-bold mb-0.5">
                    {isBg ? '256-bit SSL Криптиране' : 'High-Grade Encryption'}
                  </strong>
                  <span className="text-slate-500">
                    {isBg ? 'Всички данни се предават криптирано.' : 'End-to-end data encryption in transit & at rest.'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="block text-slate-900 font-bold mb-0.5">
                    {isBg ? 'Без Продажба на Данни' : 'Zero Data Selling'}
                  </strong>
                  <span className="text-slate-500">
                    {isBg ? 'Никога не продаваме вашите контакти.' : 'We never sell your contacts to marketers.'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5">
                <RotateCcw className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <strong className="block text-slate-900 font-bold mb-0.5">
                    {isBg ? 'Пълен Контрол (GDPR)' : 'Right to be Forgotten'}
                  </strong>
                  <span className="text-slate-500">
                    {isBg ? 'Право на експорт и изтриване на данни.' : 'One-click export and deletion requests.'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Table of Contents */}
          <div className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-600" />
                <span>{isBg ? 'Раздели на политиката' : 'Privacy Sections'}</span>
              </h3>
              <nav className="space-y-1">
                {sections.map((sec) => (
                  <button
                    key={sec.id}
                    onClick={() => scrollToSection(sec.id)}
                    className={`w-full text-left text-xs font-semibold px-3 py-2 rounded-xl transition-all flex items-center justify-between cursor-pointer ${
                      activeSection === sec.id
                        ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200/70 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span>{isBg ? sec.titleBg : sec.titleEn}</span>
                    {activeSection === sec.id && <ChevronRight className="w-3.5 h-3.5 text-emerald-600" />}
                  </button>
                ))}
              </nav>

              <div className="mt-6 pt-5 border-t border-slate-100">
                <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/60 text-xs text-slate-600">
                  <p className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isBg ? 'Длъжностно лице (DPO)' : 'DPO Inquiries'}</span>
                  </p>
                  <p className="mb-2 text-[11px] leading-relaxed">
                    {isBg
                      ? 'Упражнете вашите GDPR права или задайте въпрос на нашия отговорник по защита на данните.'
                      : 'Exercise your GDPR rights directly with our Data Protection Officer.'}
                  </p>
                  <a
                    href="mailto:privacy@eventor.bg"
                    className="font-bold text-emerald-700 hover:underline flex items-center gap-1"
                  >
                    <span>privacy@eventor.bg</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Legal Articles */}
          <div className="lg:col-span-8 space-y-8">
            {/* Section 1 */}
            <article id="controller" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '1. Данни за Администратора на лични данни' : '1. Data Controller Information'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? 'Администратор на личните данни съгласно Регламент (ЕС) 2016/679 (GDPR) е „Евентор Технолоджис“ ЕООД, ЕИК 207819234, със седалище и адрес на управление: гр. София 1404, бул. „България“ 102, България.'
                    : 'The Data Controller in respect of processing operations on this Platform under EU Regulation 2016/679 is "Eventor Technologies" Ltd, UIC 207819234, 102 Bulgaria Blvd, Sofia 1404, Bulgaria.'}
                </p>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-0.5">{isBg ? 'Имейл за защита на данните:' : 'Data Protection Email:'}</span>
                    <strong className="text-slate-800">privacy@eventor.bg</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">{isBg ? 'Длъжностно лице по защита на данните:' : 'Designated DPO:'}</span>
                    <strong className="text-slate-800">dpo@eventor.bg</strong>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 2 */}
            <article id="data" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '2. Какви лични данни събираме' : '2. Categories of Personal Data Collected'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? 'В зависимост от начина, по който взаимодействате с Eventor, ние събираме следните категории данни:'
                    : 'Depending on your platform interaction, we collect the following structured data sets:'}
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>
                    <strong>{isBg ? 'Данни за регистрация и профил:' : 'Account & Profile Data:'}</strong>{' '}
                    {isBg
                      ? 'Име и фамилия, имейл адрес, парола (криптирана с хеш), телефонен номер, роля (Клиент / Изпълнител / Администратор), профилна снимка/аватар.'
                      : 'Full name, email address, salted password hash, phone number, user role (Host / Vendor / Admin), and profile avatar.'}
                  </li>
                  <li>
                    <strong>{isBg ? 'Бизнес и верификационни данни (за Изпълнители):' : 'Business & Verification Data (Vendors):'}</strong>{' '}
                    {isBg
                      ? 'Фирмено наименование, ЕИК/БУЛСТАТ, ДДС номер, адрес по регистрация, IBAN/PayPal акаунт, застрахователни сертификати, портфолио снимки.'
                      : 'Company registration name, national tax/company ID (BULSTAT), VAT number, bank IBAN or PayPal recipient address, business insurance certificate, and portfolio media.'}
                  </li>
                  <li>
                    <strong>{isBg ? 'Данни за събития и запитвания (RFQ):' : 'Event Workspace & Inquiry Parameters:'}</strong>{' '}
                    {isBg
                      ? 'Тип събитие (сватба, рожден ден, корпоративно парти), дата, локация/град, брой очаквани гости, индикативен бюджет и специфични изисквания.'
                      : 'Event classification, target date, destination city/venue, expected guest headcount, budget expectations, and bespoke creative notes.'}
                  </li>
                  <li>
                    <strong>{isBg ? 'Транзакционни метаданни:' : 'Transaction Metadata:'}</strong>{' '}
                    {isBg
                      ? 'Номер на поръчка, стойност на капарото, статус на плащането в PayPal (Eventor не съхранява данни за банкови карти; транзакциите се обработват директно от PayPal).'
                      : 'Order identifier, deposit amount, PayPal payment confirmation token. (Eventor does not store credit card numbers; card processing is executed directly by PayPal).'}
                  </li>
                  <li>
                    <strong>{isBg ? 'Технически и аналитични данни:' : 'Technical & Telemetry Data:'}</strong>{' '}
                    {isBg
                      ? 'IP адрес, тип браузър, езикови настройки (eventor_lang), логове за вход и бисквитки за сигурност.'
                      : 'IP address, browser user-agent, preferred language cookie (eventor_lang), session authentication tokens, and audit logs.'}
                  </li>
                </ul>
              </div>
            </article>

            {/* Section 3 */}
            <article id="legal" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '3. Правни основания за обработване на данните' : '3. Legal Grounds for Processing'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? 'Ние обработваме Вашите лични данни само при наличие на законосъобразно основание съгласно чл. 6 от GDPR:'
                    : 'We process personal data strictly where permitted by Article 6 of the GDPR:'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <strong className="block text-slate-900 text-xs font-bold mb-1">
                      {isBg ? 'Изпълнение на договор (чл. 6(1)(б))' : 'Contract Performance (Art. 6(1)(b))'}
                    </strong>
                    <span className="text-slate-500 text-xs">
                      {isBg
                        ? 'За предоставяне на услугите, свързване на клиент с изпълнител и обработка на резервации.'
                        : 'To coordinate event offers, facilitate vendor discovery, and manage escrow deposit reservations.'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <strong className="block text-slate-900 text-xs font-bold mb-1">
                      {isBg ? 'Законово задължение (чл. 6(1)(в))' : 'Legal Compliance (Art. 6(1)(c))'}
                    </strong>
                    <span className="text-slate-500 text-xs">
                      {isBg
                        ? 'Спазване на данъчното и счетоводното законодателство на Р. България (ЗДДС, ЗСч).'
                        : 'Fulfilling mandatory statutory taxation, invoice reporting, and accounting obligations in Bulgaria.'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <strong className="block text-slate-900 text-xs font-bold mb-1">
                      {isBg ? 'Легитимен интерес (чл. 6(1)(е))' : 'Legitimate Interests (Art. 6(1)(f))'}
                    </strong>
                    <span className="text-slate-500 text-xs">
                      {isBg
                        ? 'Предотвратяване на измами, защита на сигурността на платформата и валидиране на отзиви.'
                        : 'Fraud detection, platform cybersecurity, review validation, and technical error monitoring.'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                    <strong className="block text-slate-900 text-xs font-bold mb-1">
                      {isBg ? 'Съгласие (чл. 6(1)(а))' : 'Freely Given Consent (Art. 6(1)(a))'}
                    </strong>
                    <span className="text-slate-500 text-xs">
                      {isBg
                        ? 'За изпращане на маркетинг бюлетин и незадължителни аналитични бисквитки.'
                        : 'For marketing email dispatch and optional analytics/advertising cookie placement.'}
                    </span>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 4 */}
            <article id="purpose" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '4. Цели на обработването' : '4. Purposes of Data Processing'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? 'Вашите данни се използват единствено за конкретно определени цели:'
                    : 'Personal information collected is utilized exclusively for transparent objectives:'}
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>{isBg ? 'Създаване, поддържане и сигурност на потребителския акаунт.' : 'Creating, maintaining, and authenticating your user credentials.'}</li>
                  <li>{isBg ? 'Изпращане на запитвания от организатори до съответните локални изпълнители.' : 'Transmitting tailored RFQ parameters from planners to matching vendors in the region.'}</li>
                  <li>{isBg ? 'Осигуряване на сигурни съобщения в реално време между клиент и доставчик.' : 'Facilitating secure, real-time end-to-end inquiries and negotiation chat.'}</li>
                  <li>{isBg ? 'Обработване на 20% капаро и абонаментни планове чрез PayPal.' : 'Processing escrow deposits and SaaS provider subscription memberships via PayPal.'}</li>
                  <li>{isBg ? 'Техническа поддръжка, разрешаване на спорове и клиентско обслужване.' : 'Concierge dispute mediation, ticketing support, and customer assistance.'}</li>
                </ul>
              </div>
            </article>

            {/* Section 5 */}
            <article id="sharing" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '5. Споделяне на данни с трети страни' : '5. Data Sharing & Third-Party Processors'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? 'Eventor НЕ продава, не отдава под наем и не търгува с Вашите лични данни. Споделяне се извършва само в следните строго регламентирани случаи:'
                    : 'Eventor does NOT sell, monetize, or license your personal information to data brokers. Data dissemination is restricted to authorized partners:'}
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    <strong>{isBg ? 'Между Клиент и избран Изпълнител:' : 'Between Host and Confirmed Vendor:'}</strong>{' '}
                    {isBg
                      ? 'При приемане на оферта, контактните данни (име, телефон, имейл, детайли за локацията) се предоставят на двете страни с цел изпълнение на услугата.'
                      : 'Upon offer acceptance, operational contact coordinates are exchanged solely to execute the event service.'}
                  </li>
                  <li>
                    <strong>{isBg ? 'Платежни оператори:' : 'Payment Gateways:'}</strong>{' '}
                    {isBg
                      ? 'PayPal (Europe) S.à r.l. et Cie, S.C.A. за безопасно плащане и защита на купувача.'
                      : 'PayPal (Europe) S.à r.l. et Cie for PCI-compliant escrow transactions.'}
                  </li>
                  <li>
                    <strong>{isBg ? 'Облачна инфраструктура и хостинг:' : 'Cloud & Hosting Infrastructure:'}</strong>{' '}
                    {isBg
                      ? 'Сървъри в Европейския съюз (Google Cloud Platform / Firebase) с най-високи сертификати за сигурност (ISO 27001, SOC 2).'
                      : 'Hosting clusters stationed in the European Union (Google Cloud / Firebase, EU regions) conforming to ISO 27001 and SOC 2.'}
                  </li>
                  <li>
                    <strong>{isBg ? 'Компетентни държавни органи:' : 'Government Authorities:'}</strong>{' '}
                    {isBg
                      ? 'При официално писмено искане по реда на закона (НАП, МВР, съд).'
                      : 'Where compelled under binding statutory orders from judiciary or law enforcement authorities.'}
                  </li>
                </ul>
              </div>
            </article>

            {/* Section 6 */}
            <article id="retention" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '6. Срокове за съхранение на данните' : '6. Data Retention Schedule'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? 'Ние съхраняваме личните Ви данни само толкова дълго, колкото е необходимо за постигане на съответните цели:'
                    : 'Personal data is retained solely for duration periods dictated by business necessity or statute:'}
                </p>
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                    <span className="font-semibold text-slate-700">{isBg ? 'Активен потребителски профил' : 'Active User Accounts'}</span>
                    <span className="text-slate-500">{isBg ? 'До изтриване на профила от потребителя' : 'Until voluntary account termination'}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                    <span className="font-semibold text-slate-700">{isBg ? 'Счетоводни документи и фактури' : 'Accounting & Invoices'}</span>
                    <span className="text-slate-500">{isBg ? '10 години (съгласно Закона за счетоводството)' : '10 years (statutory Bulgarian tax law)'}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                    <span className="font-semibold text-slate-700">{isBg ? 'Комуникация и съобщения по събития' : 'Chat & Event Messages'}</span>
                    <span className="text-slate-500">{isBg ? '12 месеца след приключване на събитието' : '12 months post-event date'}</span>
                  </div>
                </div>
              </div>
            </article>

            {/* Section 7 */}
            <article id="security" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '7. Технически и организационни мерки за сигурност' : '7. Security Measures & Encryption'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? 'Сигурността на данните в Eventor е гарантирана чрез внедрени авангардни мерки за защита:'
                    : 'Data sovereignty and integrity within Eventor are safeguarded through multi-layered cyber defenses:'}
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>{isBg ? '256-битово SSL/TLS криптиране на целия трафик между браузъра и сървърите.' : '256-bit SSL/TLS transport-layer encryption spanning all web and mobile traffic.'}</li>
                  <li>{isBg ? 'Криптиране на базите данни в покой (Encryption at Rest - AES-256).' : 'AES-256 encryption at rest across all hosted storage engines.'}</li>
                  <li>{isBg ? 'Двуфакторна автентикация (2FA) за администраторски и бизнес профили.' : 'Multi-factor authentication (2FA) enforcement for privileged accounts.'}</li>
                  <li>{isBg ? 'Автоматизирано архивиране и стриктни политики за контрол на достъпа (Role-Based Access Control).' : 'Automated redundancy backups and granular role-based access controls.'}</li>
                </ul>
              </div>
            </article>

            {/* Section 8 */}
            <article id="rights" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '8. Вашите права съгласно GDPR' : '8. Your Rights Under GDPR'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? 'Като субект на данни, Вие разполагате с пълния набор от права, гарантирани от европейското право:'
                    : 'As an EU data subject, you hold comprehensive non-waivable rights under GDPR:'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {[
                    {
                      nameBg: 'Право на достъп (чл. 15)',
                      nameEn: 'Right of Access (Art. 15)',
                      descBg: 'Да получите копие от всички Ваши лични данни, които обработваме.',
                      descEn: 'Obtain confirmation and a copy of all personal data held about you.',
                    },
                    {
                      nameBg: 'Право на коригиране (чл. 16)',
                      nameEn: 'Right to Rectification (Art. 16)',
                      descBg: 'Да актуализирате или коригирате неточни данни в профила си.',
                      descEn: 'Correct inaccurate or outdated personal details on your profile.',
                    },
                    {
                      nameBg: 'Право на изтриване („Забравяне“) (чл. 17)',
                      nameEn: 'Right to Erasure ("To Be Forgotten") (Art. 17)',
                      descBg: 'Да поискате окончателно заличаване на профила и данните Ви.',
                      descEn: 'Request permanent deletion of your profile and data records.',
                    },
                    {
                      nameBg: 'Право на преносимост (чл. 20)',
                      nameEn: 'Right to Data Portability (Art. 20)',
                      descBg: 'Да изтеглите данните си в структуриран JSON/CSV формат.',
                      descEn: 'Receive and transfer your data in a machine-readable format.',
                    },
                  ].map((r, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <strong className="block text-slate-900 text-xs font-bold mb-1">
                        {isBg ? r.nameBg : r.nameEn}
                      </strong>
                      <span className="text-slate-500 text-xs">
                        {isBg ? r.descBg : r.descEn}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="pt-2">
                  {isBg
                    ? 'За да упражните което и да е от тези права, изпратете искане на: privacy@eventor.bg. Ще получите официален отговор в срок до 30 календарни дни.'
                    : 'To exercise any of these statutory rights, transmit your request to: privacy@eventor.bg. Responses are served within 30 calendar days.'}
                </p>
              </div>
            </article>

            {/* Section 9 */}
            <article id="dpo" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-4 pb-2 border-b border-slate-100">
                {isBg ? '9. Надзорен орган и жалби' : '9. Supervisory Authority & Complaints'}
              </h2>
              <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>
                  {isBg
                    ? 'Ако смятате, че Вашите права при обработка на лични данни са нарушени, имате право да подадете жалба до националния надзорен орган на Република България:'
                    : 'If you consider that our processing of personal data infringes GDPR mandates, you have the right to lodge a formal complaint with the Bulgarian Supervisory Authority:'}
                </p>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <strong className="text-slate-900 block font-bold">
                    {isBg ? 'Комисия за защита на личните данни (КЗЛД)' : 'Commission for Personal Data Protection (CPDP)'}
                  </strong>
                  <p className="text-slate-600">
                    Адрес: гр. София 1592, бул. „Проф. Цветан Лазаров” № 2<br />
                    Електронна поща: kzld@cpdp.bg<br />
                    Интернет страница: <a href="https://www.cpdp.bg" target="_blank" rel="noopener noreferrer" className="text-cyan-600 font-bold hover:underline">www.cpdp.bg</a>
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
};


/* =========================================================================
   3. COOKIES POLICY & PREFERENCES PAGE (/cookies, /cookie-policy)
   ========================================================================= */

interface CookieConsentState {
  essential: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

export const CookiesPage: React.FC = () => {
  const { language } = useTranslation();
  const { showToast } = useToast();
  const isBg = language === 'bg';

  const [cookieSettings, setCookieSettings] = useState<CookieConsentState>(() => {
    try {
      const saved = localStorage.getItem('eventor_cookie_preferences');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    return {
      essential: true,
      functional: true,
      analytics: true,
      marketing: false,
    };
  });

  const handleToggle = (key: keyof CookieConsentState) => {
    if (key === 'essential') return; // Cannot toggle essential cookies
    setCookieSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSavePreferences = () => {
    localStorage.setItem('eventor_cookie_preferences', JSON.stringify(cookieSettings));
    showToast(
      isBg
        ? 'Предпочитанията за бисквитките бяха запазени успешно!'
        : 'Cookie preferences saved successfully!',
      'success'
    );
  };

  const handleAcceptAll = () => {
    const allOn: CookieConsentState = {
      essential: true,
      functional: true,
      analytics: true,
      marketing: true,
    };
    setCookieSettings(allOn);
    localStorage.setItem('eventor_cookie_preferences', JSON.stringify(allOn));
    showToast(
      isBg ? 'Всички бисквитки бяха приети!' : 'All cookies accepted!',
      'success'
    );
  };

  const handleAcceptEssentialOnly = () => {
    const essentialOnly: CookieConsentState = {
      essential: true,
      functional: false,
      analytics: false,
      marketing: false,
    };
    setCookieSettings(essentialOnly);
    localStorage.setItem('eventor_cookie_preferences', JSON.stringify(essentialOnly));
    showToast(
      isBg ? 'Запазени са само задължителните бисквитки!' : 'Only essential cookies enabled!',
      'info'
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-10 pb-24">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6">
          <Link to="/" className="hover:text-cyan-600 transition-colors">
            {isBg ? 'Начало' : 'Home'}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-800 font-bold">
            {isBg ? 'Политика за бисквитки' : 'Cookie Policy'}
          </span>
        </div>

        {/* Hero Banner */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm mb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

          <div className="max-w-3xl relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-100 text-amber-900 mb-4">
              <Cookie className="w-3.5 h-3.5 text-amber-700" />
              <span>{isBg ? 'ePrivacy Директива & GDPR' : 'ePrivacy Directive & GDPR'}</span>
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight mb-4">
              {isBg ? 'Политика за Бисквитките (Cookies)' : 'Cookie Policy & Consent Settings'}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {isBg
                ? 'Eventor използва „бисквитки“ и сходни технологии за осигуряване на стабилна и сигурна работа на сайта, запомняне на вашите езикови предпочитания и оптимизиране на потребителското изживяване при резервиране на услуги.'
                : 'Eventor utilizes cookies and related storage technologies to deliver an encrypted, resilient user experience, preserve your language preferences, and optimize event vendor discovery.'}
            </p>
          </div>
        </div>

        {/* Interactive Cookie Preference Manager Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-cyan-200 shadow-lg shadow-cyan-900/5 mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 mb-6">
            <div>
              <span className="text-xs font-extrabold text-cyan-600 uppercase tracking-wider block mb-1">
                {isBg ? 'Интерактивно управление' : 'Interactive Preferences'}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {isBg ? 'Вашите настройки за поверителност' : 'Your Cookie Settings'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAcceptEssentialOnly}
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                {isBg ? 'Само задължителни' : 'Only Essential'}
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="btn-primary-modern text-xs px-4 py-2 shadow-xs cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 mr-1" />
                <span>{isBg ? 'Приеми всички' : 'Accept All'}</span>
              </button>
            </div>
          </div>

          {/* 4 Cookie Category Cards */}
          <div className="space-y-4">
            {/* Category 1: Essential */}
            <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {isBg ? '1. Задължителни бисквитки (Strictly Necessary)' : '1. Strictly Necessary Cookies'}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 uppercase">
                    {isBg ? 'Винаги активни' : 'Always Active'}
                  </span>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed">
                  {isBg
                    ? 'Тези бисквитки са критични за функционирането на сайта (управление на вход в профила, CSRF защита срещу кибератаки, поддържане на сесията при резервация). Те не могат да бъдат деактивирани.'
                    : 'Critical for website operations (session persistence, CSRF security tokens, PayPal authentication callbacks). Cannot be disabled.'}
                </p>
              </div>

              <div className="shrink-0">
                <span className="text-xs font-bold text-slate-400 bg-slate-200/80 px-3 py-1.5 rounded-xl">
                  {isBg ? 'Задължителни' : 'Required'}
                </span>
              </div>
            </div>

            {/* Category 2: Functional */}
            <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 mb-1">
                  <Sliders className="w-4 h-4 text-cyan-600" />
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {isBg ? '2. Функционални бисквитки (Functional)' : '2. Functional & Preference Cookies'}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-100 text-cyan-800 uppercase">
                    {cookieSettings.functional ? (isBg ? 'Включени' : 'Enabled') : (isBg ? 'Изключени' : 'Disabled')}
                  </span>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed">
                  {isBg
                    ? 'Позволяват на сайта да запомни вашия избор на език (български / английски), избраните филтри в каталога с изпълнители и потребителски настройки.'
                    : 'Enables remembrance of chosen language (eventor_lang), vendor catalog filter preferences, and planning tool workspace states.'}
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggle('functional')}
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${
                    cookieSettings.functional ? 'bg-cyan-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                  aria-label="Toggle Functional Cookies"
                >
                  <span className="bg-white w-4 h-4 rounded-full shadow-md transform transition"></span>
                </button>
              </div>
            </div>

            {/* Category 3: Analytics */}
            <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {isBg ? '3. Аналитични бисквитки (Analytics & Performance)' : '3. Analytics & Performance Cookies'}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800 uppercase">
                    {cookieSettings.analytics ? (isBg ? 'Включени' : 'Enabled') : (isBg ? 'Изключени' : 'Disabled')}
                  </span>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed">
                  {isBg
                    ? 'Помагат ни да разберем как посетителите използват Eventor чрез анонимни статистически метрики (време на зареждане, най-посещавани категории). Не съдържат лични данни.'
                    : 'Permits anonymous metrics regarding visitor navigation patterns, platform speed, and most viewed event categories to optimize site performance.'}
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggle('analytics')}
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${
                    cookieSettings.analytics ? 'bg-cyan-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                  aria-label="Toggle Analytics Cookies"
                >
                  <span className="bg-white w-4 h-4 rounded-full shadow-md transform transition"></span>
                </button>
              </div>
            </div>

            {/* Category 4: Marketing */}
            <div className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 mb-1">
                  <Cookie className="w-4 h-4 text-amber-600" />
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {isBg ? '4. Маркетингови бисквитки (Targeting & Ads)' : '4. Marketing & Social Cookies'}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 uppercase">
                    {cookieSettings.marketing ? (isBg ? 'Включени' : 'Enabled') : (isBg ? 'Изключени' : 'Disabled')}
                  </span>
                </div>
                <p className="text-slate-500 text-xs leading-relaxed">
                  {isBg
                    ? 'Използват се за измерване на ефективността на нашите рекламни кампании в социални мрежи (Facebook, Instagram) и показване на релевантно съдържание.'
                    : 'Used to measure campaign attribution and provide tailored promotions on external networks.'}
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggle('marketing')}
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ease-in-out ${
                    cookieSettings.marketing ? 'bg-cyan-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                  aria-label="Toggle Marketing Cookies"
                >
                  <span className="bg-white w-4 h-4 rounded-full shadow-md transform transition"></span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleSavePreferences}
              className="btn-primary-modern text-xs sm:text-sm py-2.5 px-6 shadow-md cursor-pointer"
            >
              <Check className="w-4 h-4 mr-1.5" />
              <span>{isBg ? 'Запази моите предпочитания' : 'Save My Preferences'}</span>
            </button>
          </div>
        </div>

        {/* Detailed Cookie Inventory Table */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-12">
          <div className="mb-6">
            <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-1">
              {isBg ? 'Прозрачност и одит' : 'Audit & Inventory'}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              {isBg ? 'Списък на използваните бисквитки в Eventor' : 'Detailed Cookie Inventory'}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 font-extrabold">
                  <th className="p-3.5 rounded-l-xl">{isBg ? 'Име на бисквитка' : 'Cookie Name'}</th>
                  <th className="p-3.5">{isBg ? 'Доставчик' : 'Provider'}</th>
                  <th className="p-3.5">{isBg ? 'Категория' : 'Category'}</th>
                  <th className="p-3.5">{isBg ? 'Предназначение' : 'Purpose'}</th>
                  <th className="p-3.5 rounded-r-xl">{isBg ? 'Срок' : 'Duration'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr>
                  <td className="p-3.5 font-mono font-bold text-slate-900">eventor_auth_user</td>
                  <td className="p-3.5 font-semibold text-slate-800">eventor.bg</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold">
                      {isBg ? 'Задължителна' : 'Essential'}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {isBg ? 'Съхранява токен за автентикация и активна потребителска сесия.' : 'Maintains authenticated session state for logged-in user.'}
                  </td>
                  <td className="p-3.5 text-slate-500">{isBg ? '30 дни' : '30 days'}</td>
                </tr>

                <tr>
                  <td className="p-3.5 font-mono font-bold text-slate-900">eventor_lang</td>
                  <td className="p-3.5 font-semibold text-slate-800">eventor.bg</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 font-bold">
                      {isBg ? 'Функционална' : 'Functional'}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {isBg ? 'Запомня избрания език на интерфейса (bg / en).' : 'Stores UI language preference across navigations.'}
                  </td>
                  <td className="p-3.5 text-slate-500">{isBg ? '1 година' : '1 year'}</td>
                </tr>

                <tr>
                  <td className="p-3.5 font-mono font-bold text-slate-900">eventor_cookie_preferences</td>
                  <td className="p-3.5 font-semibold text-slate-800">eventor.bg</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold">
                      {isBg ? 'Задължителна' : 'Essential'}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {isBg ? 'Запазва Вашите индивидуални настройки за съгласие за бисквитки.' : 'Persists user cookie consent selections.'}
                  </td>
                  <td className="p-3.5 text-slate-500">{isBg ? '1 година' : '1 year'}</td>
                </tr>

                <tr>
                  <td className="p-3.5 font-mono font-bold text-slate-900">__paypal_storage__</td>
                  <td className="p-3.5 font-semibold text-slate-800">paypal.com</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold">
                      {isBg ? 'Задължителна' : 'Essential'}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {isBg ? 'Сигурна обработка на плащания и капаро в ескроу през PayPal.' : 'Secure PayPal checkout session integrity.'}
                  </td>
                  <td className="p-3.5 text-slate-500">{isBg ? 'Сесия' : 'Session'}</td>
                </tr>

                <tr>
                  <td className="p-3.5 font-mono font-bold text-slate-900">_ga / _ga_eventor</td>
                  <td className="p-3.5 font-semibold text-slate-800">Google</td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-bold">
                      {isBg ? 'Аналитична' : 'Analytics'}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {isBg ? 'Анонимна статистика за трафика и посещаемостта на категориите.' : 'Anonymous aggregated traffic & view time metrics.'}
                  </td>
                  <td className="p-3.5 text-slate-500">{isBg ? '2 години' : '2 years'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* How to manage in browser instructions */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
          <h3 className="font-bold text-slate-900 text-base mb-3 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-600" />
            <span>{isBg ? 'Как да управлявате бисквитките от Вашия браузър' : 'How to Manage Cookies Directly in Your Browser'}</span>
          </h3>
          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">
            {isBg
              ? 'Освен чрез нашия панел за настройки, можете да контролирате или изтривате бисквитките по всяко време директно от настройките на Вашия уеб браузър. Имайте предвид, че деактивирането на задължителните бисквитки може да наруши нормалното функциониране на входа в профила и плащанията.'
              : 'In addition to our preference panel, you may purge or block cookies via browser settings. Note that disabling essential cookies may impact account access and PayPal deposit processing.'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <a
              href="https://support.google.com/chrome/answer/95647"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-center font-bold text-slate-800 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Google Chrome</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
            <a
              href="https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-center font-bold text-slate-800 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Apple Safari</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
            <a
              href="https://support.mozilla.org/kb/enhanced-tracking-protection-firefox-desktop"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-center font-bold text-slate-800 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Mozilla Firefox</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
            <a
              href="https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-center font-bold text-slate-800 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Microsoft Edge</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
