import React, { useState, useEffect } from 'react';
import { BusinessLayout } from '../../components/business/BusinessLayout';
import { storage } from '../../services/storageService';
import { PromotionItem, Business } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import {
  Sparkles,
  Megaphone,
  CheckCircle2,
  ShieldCheck,
  Star,
  Zap,
  TrendingUp,
  Clock,
  Eye,
  Check,
  ArrowRight,
  Flame,
  Tag,
  Percent,
} from 'lucide-react';

export const BusinessPromotionsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const currentBiz: Business = storage.getActiveBusiness();

  const [promotions, setPromotions] = useState<PromotionItem[]>(() => storage.getPromotions());
  const [settings, setSettings] = useState(() => storage.getSettings());
  const [selectedPlacement, setSelectedPlacement] = useState<
    'CATEGORY_TOP' | 'HOMEPAGE' | 'SPONSORED'
  >('CATEGORY_TOP');
  const [durationDays, setDurationDays] = useState<number>(30);
  const [isActivating, setIsActivating] = useState(false);

  useEffect(() => {
    return storage.subscribe(() => {
      setPromotions(storage.getPromotions());
      setSettings(storage.getSettings());
    });
  }, []);

  const bizPromotions = promotions.filter(
    (p) => p.businessId === currentBiz.id || p.businessName === currentBiz.name
  );

  const boostPlans = [
    {
      id: 'CATEGORY_TOP' as const,
      title: isBg ? 'Лидер в категорията' : 'Category Leader',
      tagline: isBg ? '1-во място в категорията в съответния град' : 'Top 1 ranking in your category & city',
      badge: isBg ? 'Най-популярен' : 'Most Popular',
      price14: settings.boostCategoryTopPrice14 ?? 29,
      price30: settings.boostCategoryTopPrice30 ?? 49,
      multiplier: '3.8x',
      features: isBg
        ? [
            'Позиция над всички стандартни резултати',
            'Златна значка "Препоръчан избор"',
            'Директен бутон "Изпрати запитване"',
            'Приоритет в клиентските съвпадения',
          ]
        : [
            'Position above standard catalog listings',
            'Golden "Recommended Choice" badge',
            'Direct "Send Inquiry" CTA button',
            'Priority matching in customer search',
          ],
      gradient: 'from-amber-500 to-orange-500',
    },
    {
      id: 'HOMEPAGE' as const,
      title: isBg ? 'Начална страница Spotlight' : 'Homepage Hero Spotlight',
      tagline: isBg ? 'Показване на първа страница на Eventor' : 'Showcased directly on the Eventor homepage',
      badge: isBg ? 'Максимален обхват' : 'Maximum Reach',
      price14: settings.boostHomepagePrice14 ?? 39,
      price30: settings.boostHomepagePrice30 ?? 69,
      multiplier: '5.2x',
      features: isBg
        ? [
            'Показване в началната въртележка (Hero)',
            'Покритие на всички градове в страната',
            'Препоръка от екипа на Eventor',
            'Включване в седмичния бюлетин за сватби',
          ]
        : [
            'Featured in homepage Hero showcase',
            'Nationwide exposure across all cities',
            'Editorial staff recommendation ribbon',
            'Included in weekly wedding newsletter',
          ],
      gradient: 'from-cyan-600 to-blue-600',
    },
    {
      id: 'SPONSORED' as const,
      title: isBg ? 'Спонсорирано търсене' : 'Sponsored Search Placement',
      tagline: isBg ? 'Увеличава видимостта при ключови търсения' : 'Boosts card visibility across keyword searches',
      badge: isBg ? 'Бюджетен избор' : 'Budget Friendly',
      price14: settings.boostSponsoredPrice14 ?? 19,
      price30: settings.boostSponsoredPrice30 ?? 34,
      multiplier: '2.4x',
      features: isBg
        ? [
            'Етикет "Спонсориран партньор"',
            'Увеличение на прегледите на профила',
            'Показване в блог статии и ръководства',
          ]
        : [
            '"Sponsored Partner" verified tag',
            'Increased profile visits from organic search',
            'Highlighted in guides and tools pages',
          ],
      gradient: 'from-purple-600 to-indigo-600',
    },
  ];

  const discountEnabled = !!settings.boostDiscountEnabled && (settings.boostDiscountPercentage || 0) > 0;
  const discountPercentage = settings.boostDiscountPercentage || 0;
  const discountBadgeText = settings.boostDiscountBadgeText || (isBg ? 'Сезонна отстъпка' : 'Special Discount');

  const getDiscountedPrice = (origPrice: number): number => {
    if (!discountEnabled) return origPrice;
    return Math.round(origPrice * (1 - discountPercentage / 100));
  };

  const selectedPlan = boostPlans.find((p) => p.id === selectedPlacement) || boostPlans[0];
  const origActivePrice = durationDays === 14 ? selectedPlan.price14 : selectedPlan.price30;
  const activePrice = getDiscountedPrice(origActivePrice);
  const activeSavings = origActivePrice - activePrice;

  const handleActivateBoost = () => {
    setIsActivating(true);
    setTimeout(() => {
      storage.requestPromotion(currentBiz.id, selectedPlacement, durationDays);
      setIsActivating(false);
      showToast(
        isBg
          ? `Промоцията "${selectedPlan.title}" беше активирана успешно за ${durationDays} дни!`
          : `Boost campaign "${selectedPlan.title}" activated for ${durationDays} days!`,
        'success'
      );
    }, 600);
  };

  return (
    <BusinessLayout
      activeTitle={isBg ? 'Промоции & Каталожен Boost' : 'Promotions & Marketplace Boost'}
      activeSubtitle={
        isBg
          ? 'Увеличете видимостта си, спечелете първи позиции в каталога и получавайте до 5 пъти повече запитвания.'
          : 'Elevate your directory ranking, capture prime spotlight placement, and win up to 5x more client inquiries.'
      }
    >
      <div className="space-y-8">
        {/* Value Banner */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-950 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-md">
          <div className="absolute right-0 top-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-2xl relative z-10 space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isBg ? 'Гарантиран растеж' : 'High Visibility Engine'}</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isBg
                ? 'Бъдете първият избор на клиентите, търсещи услуги във вашия град'
                : 'Stand out at the very top when clients search for your services'}
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              {isBg
                ? 'Промотираните профили в Eventor генерират средно с 380% повече изпратени запитвания и сключват 2 пъти повече резервации.'
                : 'Featured vendors on Eventor enjoy 380% higher inquiry volumes and confirm bookings twice as fast.'}
            </p>

            {discountEnabled && (
              <div className="pt-2">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-black bg-rose-500/20 text-rose-300 border border-rose-400/30 backdrop-blur-xs">
                  <Tag className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span>
                    {discountBadgeText}: {isBg ? `-${discountPercentage}% промоционална отстъпка на всички пакети за ограничен период!` : `-${discountPercentage}% promotional discount across all packages!`}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 3 Boost Package Options */}
        <div>
          <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
            <h3 className="text-base font-extrabold text-slate-900">
              {isBg ? 'Изберете пакет за промотиране' : 'Select a Promotion Package'}
            </h3>

            {/* Duration Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setDurationDays(14)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  durationDays === 14 ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                14 {isBg ? 'дни' : 'days'}
              </button>
              <button
                type="button"
                onClick={() => setDurationDays(30)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  durationDays === 30 ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                30 {isBg ? 'дни (Препоръчано)' : 'days (Best Value)'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 motion-safe:md:[&>*:hover]:-translate-y-1">
            {boostPlans.map((plan) => {
              const isSelected = selectedPlacement === plan.id;
              const origPrice = durationDays === 14 ? plan.price14 : plan.price30;
              const finalPrice = getDiscountedPrice(origPrice);
              const hasDiscount = discountEnabled && origPrice > finalPrice;

              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlacement(plan.id)}
                  className={`rounded-3xl p-6 border transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                    isSelected
                      ? 'bg-white border-cyan-500 shadow-lg shadow-cyan-500/10 ring-2 ring-cyan-500/20'
                      : 'bg-white border-slate-200/80 hover:border-slate-300 shadow-xs'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-slate-100 text-slate-700">
                        {plan.badge}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        <TrendingUp className="w-3 h-3" />
                        {plan.multiplier} {isBg ? 'ръст' : 'traffic'}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-base text-slate-900 tracking-tight">
                        {plan.title}
                      </h4>
                      <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                        {plan.tagline}
                      </p>
                    </div>

                    <div className="space-y-1.5 py-1">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-3xl font-black text-slate-900">€{finalPrice}</span>
                        {hasDiscount && (
                          <span className="text-sm font-bold text-slate-400 line-through">
                            €{origPrice}
                          </span>
                        )}
                        <span className="text-xs text-slate-400 font-semibold">
                          / {durationDays} {isBg ? 'дни' : 'days'}
                        </span>
                      </div>
                      {hasDiscount && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-black text-rose-700 bg-rose-50 border border-rose-200/80">
                          <Tag className="w-3 h-3 text-rose-500" />
                          <span>{discountBadgeText}</span>
                          <span className="bg-rose-500 text-white text-[10px] px-1.5 py-0.2 rounded-md ml-0.5">-{discountPercentage}%</span>
                        </div>
                      )}
                    </div>

                    <ul className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-cyan-600 mt-0.5 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6">
                    <button
                      type="button"
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white shadow-md shadow-cyan-600/20'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <span>{isSelected ? (isBg ? 'Избран план' : 'Selected Plan') : (isBg ? 'Избери този план' : 'Select Plan')}</span>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Visual Mockup: How your card will look */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Eye className="w-4 h-4 text-cyan-600" />
                <h3 className="text-base font-extrabold text-slate-900">
                  {isBg ? 'Визуализация на вашия промотиран профил' : 'Live Mockup: Featured Storefront'}
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                {isBg
                  ? 'Ето как ще изглежда вашата бизнес визитка пред хилядите посетители в каталога.'
                  : 'This is how clients will see your listing with the illuminated badge & top positioning.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleActivateBoost}
              disabled={isActivating}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-md shadow-cyan-600/20 cursor-pointer shrink-0 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {isActivating
                  ? (isBg ? 'Активиране...' : 'Activating...')
                  : discountEnabled && activeSavings > 0
                  ? (isBg
                      ? `Активирай Boost за €${activePrice} (Спестявате €${activeSavings})`
                      : `Activate Boost for €${activePrice} (Save €${activeSavings})`)
                  : (isBg ? `Активирай Boost за €${activePrice}` : `Activate Boost for €${activePrice}`)}
              </span>
            </button>
          </div>

          {/* Interactive Mockup Listing Card */}
          <div className="max-w-xl mx-auto rounded-3xl border-2 border-amber-400/80 shadow-xl shadow-amber-500/10 p-5 bg-white relative overflow-hidden">
            {/* Glowing Featured Ribbon */}
            <div className="absolute top-4 right-4 z-10">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/30">
                <Flame className="w-3 h-3 fill-white" />
                <span>{isBg ? 'ТОП ПАРТНЬОР' : 'FEATURED PARTNER'}</span>
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="relative shrink-0">
                <img
                  src={
                    currentBiz.coverImage ||
                    'https://images.unsplash.com/photo-1519741497674-611481863552?w=300&auto=format&fit=crop&q=80'
                  }
                  alt={currentBiz.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover ring-2 ring-slate-100 shadow-sm"
                />
                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-black bg-slate-900/80 text-white backdrop-blur-xs">
                  {currentBiz.categoryName || 'Фотография'}
                </span>
              </div>

              <div className="space-y-1.5 flex-1 min-w-0 pr-24 sm:pr-28">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-black text-slate-900 text-base truncate">{currentBiz.name}</h4>
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                </div>

                <p className="text-slate-500 text-xs line-clamp-2">
                  {currentBiz.tagline || (isBg ? 'Професионално заснемане на сватби и събития.' : 'Professional wedding services.')}
                </p>

                <div className="flex items-center gap-3 text-xs pt-1">
                  <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {currentBiz.rating || 4.9} ({currentBiz.reviewCount || 24})
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="font-bold text-slate-700">{currentBiz.city || 'София'}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-black text-emerald-600">
                    {isBg ? 'от' : 'from'} €{currentBiz.startingPrice || 500}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Active Promotions History Table */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-900">
              {isBg ? 'Вашите активни и предишни промоции' : 'Your Boost Campaigns'}
            </h3>
            <span className="text-xs text-slate-500">
              {bizPromotions.length} {isBg ? 'кампании' : 'campaigns'}
            </span>
          </div>

          <div className="space-y-3">
            {bizPromotions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                {isBg
                  ? 'Все още нямате активни промоционални пакети. Изберете пакет по-горе, за да стартирате.'
                  : 'No active boost promotions yet. Choose a package above to launch your first campaign.'}
              </div>
            ) : (
              bizPromotions.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-black text-slate-900 text-sm">{p.placement}</div>
                      <div className="text-[11px] text-slate-500">
                        {p.startDate} — {p.endDate}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-extrabold ${
                        p.active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{p.active ? (isBg ? 'Активна' : 'Active') : (isBg ? 'Изтекла' : 'Expired')}</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </BusinessLayout>
  );
};
