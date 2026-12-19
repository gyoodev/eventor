import React, { useState, useEffect } from 'react';
import { BusinessLayout } from '../../components/business/BusinessLayout';
import { storage } from '../../services/storageService';
import { Review, Business } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import {
  Star,
  MessageSquare,
  ShieldCheck,
  Send,
  Sparkles,
  Award,
  CheckCircle2,
  Copy,
  Link as LinkIcon,
  Check,
  Share2,
  Filter,
} from 'lucide-react';

export const BusinessReviewsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const currentBiz: Business = storage.getActiveBusiness();

  const [reviews, setReviews] = useState<Review[]>(() => storage.getReviews());
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | '5' | '4' | 'UNREPLIED'>('ALL');
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [clientEmail, setClientEmail] = useState('');

  useEffect(() => {
    return storage.subscribe(() => {
      setReviews(storage.getReviews());
    });
  }, []);

  // Filter reviews for this business
  const bizReviews = reviews.filter(
    (r) => r.businessId === currentBiz.id || r.businessId === 'biz-1'
  );

  const filteredReviews = bizReviews.filter((r) => {
    if (selectedFilter === '5') return Math.round(r.rating.overall) === 5;
    if (selectedFilter === '4') return Math.round(r.rating.overall) === 4;
    if (selectedFilter === 'UNREPLIED') return !r.businessReply;
    return true;
  });

  // Calculate average criteria
  const count = bizReviews.length || 1;
  const avgOverall = (
    bizReviews.reduce((sum, r) => sum + r.rating.overall, 0) / count
  ).toFixed(1);
  const avgComm = (
    bizReviews.reduce((sum, r) => sum + r.rating.communication, 0) / count
  ).toFixed(1);
  const avgQuality = (
    bizReviews.reduce((sum, r) => sum + r.rating.quality, 0) / count
  ).toFixed(1);
  const avgValue = (
    bizReviews.reduce((sum, r) => sum + r.rating.value, 0) / count
  ).toFixed(1);
  const avgProf = (
    bizReviews.reduce((sum, r) => sum + r.rating.professionalism, 0) / count
  ).toFixed(1);

  const handleReplySubmit = (reviewId: string) => {
    const text = replyTextMap[reviewId];
    if (!text || !text.trim()) return;

    storage.replyToReview(reviewId, text.trim());
    setActiveReplyId(null);
    setReplyTextMap((prev) => ({ ...prev, [reviewId]: '' }));
    showToast(
      isBg ? 'Вашият официален отговор беше публикуван!' : 'Official reply published!',
      'success'
    );
  };

  const reviewLink = `${window.location.origin}/business/${currentBiz.slug}#reviews`;

  const handleCopyReviewLink = () => {
    navigator.clipboard.writeText(reviewLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    showToast(
      isBg ? 'Линкът за обратна връзка е копиран!' : 'Review link copied to clipboard!',
      'success'
    );
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientEmail.trim()) return;
    showToast(
      isBg
        ? `Покана за отзив беше изпратена до ${clientEmail}!`
        : `Review invitation dispatched to ${clientEmail}!`,
      'success'
    );
    setClientEmail('');
    setShowRequestModal(false);
  };

  return (
    <BusinessLayout
      activeTitle={isBg ? 'Отзиви & Репутация на бизнеса' : 'Client Reviews & Reputation'}
      activeSubtitle={
        isBg
          ? 'Следете клиентската удовлетвореност, отговаряйте на отзиви и събирайте нови препоръки.'
          : 'Track satisfaction ratings, reply to feedback, and request testimonials from happy clients.'
      }
      actions={
        <button
          type="button"
          onClick={() => setShowRequestModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-md shadow-cyan-600/20 cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{isBg ? 'Поискай отзив от клиент' : 'Request a Review'}</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Rating Scorecard Overview */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start [&>*]:min-w-0">
          {/* Main Score Box */}
          <div className="md:col-span-4 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-7 shadow-md flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
            <div>
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-cyan-400 mb-2">
                <Award className="w-4 h-4" />
                <span>{isBg ? 'Общ рейтинг на доверие' : 'Overall Trust Rating'}</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-5xl font-black tracking-tight text-white">{avgOverall}</span>
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(Number(avgOverall)) ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-slate-400 text-xs mt-2">
                {isBg
                  ? `Базиран на ${bizReviews.length} реални проверени отзива от събития в Eventor`
                  : `Calculated from ${bizReviews.length} verified client reviews on Eventor`}
              </p>
            </div>

            <div className="pt-6 border-t border-slate-700/60 mt-4 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                {isBg ? '100% отговори на запитвания' : '100% Response Rate'}
              </span>
              <span className="px-2 py-0.5 rounded-md font-bold bg-emerald-500/20 text-emerald-300">
                Top Rated
              </span>
            </div>
          </div>

          {/* 4 Criteria Bars */}
          <div className="md:col-span-8 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs flex flex-col justify-center space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900">
              {isBg ? 'Оценки по ключови критерии' : 'Performance by Criteria'}
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1 text-slate-700">
                  <span>{isBg ? 'Комуникация & Бързина' : 'Communication & Responsiveness'}</span>
                  <span className="text-slate-900">{avgComm} / 5.0</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-cyan-500"
                    style={{ width: `${(Number(avgComm) / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1 text-slate-700">
                  <span>{isBg ? 'Качество на услугата' : 'Service Quality & Execution'}</span>
                  <span className="text-slate-900">{avgQuality} / 5.0</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${(Number(avgQuality) / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1 text-slate-700">
                  <span>{isBg ? 'Съотношение цена / качество' : 'Value for Money'}</span>
                  <span className="text-slate-900">{avgValue} / 5.0</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{ width: `${(Number(avgValue) / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1 text-slate-700">
                  <span>{isBg ? 'Професионализъм & Точност' : 'Professionalism'}</span>
                  <span className="text-slate-900">{avgProf} / 5.0</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${(Number(avgProf) / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Navigation Tabs */}
        <div className="flex items-center justify-between gap-3 flex-wrap bg-white p-3 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedFilter('ALL')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedFilter === 'ALL'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBg ? `Всички (${bizReviews.length})` : `All (${bizReviews.length})`}
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('5')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedFilter === '5'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              ★ 5.0 Stars
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('4')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedFilter === '4'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              ★ 4.0 Stars
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('UNREPLIED')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedFilter === 'UNREPLIED'
                  ? 'bg-cyan-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {isBg ? 'Чакащи отговор' : 'Awaiting Reply'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyReviewLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span>{copiedLink ? (isBg ? 'Копирано!' : 'Copied!') : (isBg ? 'Копирай линк за отзиви' : 'Copy Review Link')}</span>
          </button>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {filteredReviews.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs">
              <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h4 className="text-base font-bold text-slate-900">
                {isBg ? 'Няма намерени отзиви по този филтър' : 'No reviews match this filter'}
              </h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                {isBg
                  ? 'Поканете ваши предишни клиенти да оставят отзив за вашето обслужване.'
                  : 'Invite previous clients to submit feedback for your event service.'}
              </p>
            </div>
          ) : (
            filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4"
              >
                {/* Review Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        rev.customerAvatar ||
                        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=80'
                      }
                      alt={rev.customerName}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-900">
                          {rev.customerName}
                        </span>
                        {rev.verified && (
                          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>{isBg ? 'Проверено събитие' : 'Verified Event'}</span>
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-medium">
                        {rev.eventTitle} · {rev.date}
                      </div>
                    </div>
                  </div>

                  {/* Rating Stars Chip */}
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-50 border border-amber-200/60 self-start sm:self-auto">
                    <div className="flex items-center text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < Math.round(rev.rating.overall)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-amber-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-black text-xs text-amber-900">
                      {rev.rating.overall.toFixed(1)}
                    </span>
                  </div>
                </div>

                {/* Comment Body */}
                <p className="text-slate-700 text-sm leading-relaxed bg-slate-50/70 p-4 rounded-2xl border border-slate-100">
                  "{rev.comment}"
                </p>

                {/* Criteria Mini Badges */}
                <div className="flex items-center gap-2 flex-wrap text-[11px]">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                    {isBg ? 'Комуникация:' : 'Comm:'} {rev.rating.communication}/5
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                    {isBg ? 'Качество:' : 'Quality:'} {rev.rating.quality}/5
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                    {isBg ? 'Цена / Качество:' : 'Value:'} {rev.rating.value}/5
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                    {isBg ? 'Професионализъм:' : 'Professionalism:'} {rev.rating.professionalism}/5
                  </span>
                </div>

                {/* Official Vendor Reply Display */}
                {rev.businessReply ? (
                  <div className="p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200/70 space-y-1 mt-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 font-extrabold text-cyan-900">
                        <MessageSquare className="w-3.5 h-3.5 text-cyan-600" />
                        <span>{isBg ? 'Официален отговор от изпълнителя:' : 'Official Vendor Reply:'}</span>
                      </div>
                      <span className="text-[11px] text-cyan-700 font-medium">{rev.businessReply.date}</span>
                    </div>
                    <p className="text-xs text-cyan-950 leading-relaxed font-medium mt-1">
                      {rev.businessReply.comment}
                    </p>
                  </div>
                ) : activeReplyId === rev.id ? (
                  /* Reply Input Box */
                  <div className="p-4 rounded-2xl bg-slate-50 border border-cyan-200 space-y-3 mt-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>{isBg ? 'Напишете официален отговор:' : 'Draft Official Reply:'}</span>
                      <button
                        type="button"
                        onClick={() => setActiveReplyId(null)}
                        className="text-slate-400 hover:text-slate-600 text-xs"
                      >
                        {isBg ? 'Отказ' : 'Cancel'}
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      className="w-full p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                      placeholder={
                        isBg
                          ? 'Благодарете на клиента за доверието и споделете впечатления...'
                          : 'Thank the client for their trust and mention your favorite moments...'
                      }
                      value={replyTextMap[rev.id] || ''}
                      onChange={(e) =>
                        setReplyTextMap({ ...replyTextMap, [rev.id]: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      onClick={() => handleReplySubmit(rev.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isBg ? 'Публикувай отговор' : 'Publish Reply'}</span>
                    </button>
                  </div>
                ) : (
                  /* Reply Action Trigger */
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveReplyId(rev.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 hover:text-cyan-800 hover:underline cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{isBg ? 'Отговори на отзива' : 'Reply to this review'}</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Request Review Modal */}
      {showRequestModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          onClick={() => setShowRequestModal(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-600" />
                <h3 className="font-black text-slate-900 text-lg">
                  {isBg ? 'Покана за отзив от клиент' : 'Request Client Review'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <p className="text-slate-500 text-xs leading-relaxed">
              {isBg
                ? 'Изпратете директен имейл или споделете персонален линк с вашия клиент след събитието.'
                : 'Send a direct invitation email or share your personal feedback link with past clients.'}
            </p>

            {/* Copy Direct Link */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                {isBg ? 'Персонален линк за обратна връзка:' : 'Direct Review Link:'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={reviewLink}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyReviewLink}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition shrink-0 cursor-pointer"
                >
                  {copiedLink ? (isBg ? 'Копирано' : 'Copied') : (isBg ? 'Копирай' : 'Copy')}
                </button>
              </div>
            </div>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-3 text-slate-400 text-xs uppercase font-bold">
                {isBg ? 'или изпрати по имейл' : 'or send via email'}
              </span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* Email Form */}
            <form onSubmit={handleSendInvite} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {isBg ? 'Имейл адрес на клиента:' : 'Client Email:'}
                </label>
                <input
                  type="email"
                  required
                  placeholder="client@example.bg"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 transition shadow-md shadow-cyan-600/20 cursor-pointer"
              >
                {isBg ? 'Изпрати поканата сега' : 'Send Invitation Now'}
              </button>
            </form>
          </div>
        </div>
      )}
    </BusinessLayout>
  );
};
