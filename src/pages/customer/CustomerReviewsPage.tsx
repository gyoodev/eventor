import React, { useState, useEffect } from 'react';
import { ShieldCheck, Star, Send, MessageSquare, Award, CheckCircle2 } from 'lucide-react';
import { storage } from '../../services/storageService';
import { RatingStars } from '../../components/common/RatingStars';
import { useToast } from '../../components/common/ToastContext';
import { Review, Booking } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

export const CustomerReviewsPage: React.FC = () => {
  const { language } = useTranslation();
  const [reviews, setReviews] = useState<Review[]>(storage.getReviews());
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const currentUser = storage.getCurrentUser();
  const { showToast } = useToast();

  const [selectedBookingId, setSelectedBookingId] = useState(bookings[0]?.id || '');
  const [overall, setOverall] = useState(5);
  const [communication, setCommunication] = useState(5);
  const [quality, setQuality] = useState(5);
  const [value, setValue] = useState(5);
  const [professionalism, setProfessionalism] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return storage.subscribe(() => {
      setReviews(storage.getReviews());
      setBookings(storage.getBookings());
    });
  }, []);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const targetBooking = bookings.find((b) => b.id === selectedBookingId) || bookings[0];
    if (!targetBooking) return;

    setIsSubmitting(true);
    setTimeout(() => {
      storage.addReview({
        bookingId: targetBooking.id,
        businessId: targetBooking.businessId,
        customerName: currentUser?.name || (language === 'bg' ? 'Проверен клиент' : 'Verified Client'),
        customerAvatar: currentUser?.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
        rating: {
          overall,
          communication,
          quality,
          value,
          professionalism,
        },
        comment: comment.trim(),
        photos: ['https://images.unsplash.com/photo-1519741497674-611481863552?w=500&auto=format&fit=crop&q=80'],
        eventTitle: targetBooking.eventTitle,
      });

      setIsSubmitting(false);
      showToast(
        language === 'bg'
          ? 'Благодарим ви! Вашият проверен отзив беше публикуван.'
          : 'Thank you! Your verified review has been published.',
        'success'
      );
      setComment('');
    }, 600);
  };

  const criteria = [
    {
      label: language === 'bg' ? 'Цялостно преживяване' : 'Overall Experience',
      val: overall,
      setVal: setOverall,
    },
    {
      label: language === 'bg' ? 'Комуникация и бързина' : 'Communication & Responsiveness',
      val: communication,
      setVal: setCommunication,
    },
    {
      label: language === 'bg' ? 'Качество на услугата' : 'Quality of Deliverables',
      val: quality,
      setVal: setQuality,
    },
    {
      label: language === 'bg' ? 'Съотношение цена / качество' : 'Value for Money',
      val: value,
      setVal: setValue,
    },
    {
      label: language === 'bg' ? 'Професионализъм на събитието' : 'Professionalism on Event Day',
      val: professionalism,
      setVal: setProfessionalism,
    },
  ];

  return (
    <div className="min-h-[85vh] bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="ep-panel-heading mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{language === 'bg' ? '100% Проверени оценки' : '100% Verified Reviews'}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            {language === 'bg' ? 'Отзиви и Оценки от Клиенти' : 'Customer Reviews & Ratings'}
          </h1>
          <p className="text-slate-500 text-sm max-w-2xl">
            {language === 'bg'
              ? 'Оставете проверен отзив за вашите резервирани изпълнители и вижте отговорите им от общността.'
              : 'Submit verified reviews for your booked vendors and view responses from the community.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Submit Review Box */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold w-fit mb-4">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{language === 'bg' ? 'Проверен отзив от резервация' : 'Verified Booking Review'}</span>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mb-4">
              {language === 'bg' ? 'Оценете вашия изпълнител' : 'Rate Your Vendor'}
            </h2>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {language === 'bg' ? 'Изберете потвърдена резервация' : 'Select Confirmed Booking'}
                </label>
                <select
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                >
                  {bookings.length === 0 ? (
                    <option value="">
                      {language === 'bg' ? 'Няма потвърдени резервации' : 'No confirmed bookings'}
                    </option>
                  ) : (
                    bookings.map((bk) => (
                      <option key={bk.id} value={bk.id}>
                        {bk.businessName} ({bk.businessCategory})
                      </option>
                    ))
                  )}
                </select>
              </div>

              {/* Criteria Ratings */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                {criteria.map((c) => (
                  <div className="flex items-center justify-between gap-2" key={c.label}>
                    <span className="text-xs font-semibold text-slate-700">{c.label}</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => c.setVal(star)}
                          className="p-1 text-amber-400 hover:scale-110 active:scale-95 transition-transform"
                          title={`${star} / 5`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              star <= c.val
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {language === 'bg' ? 'Вашият отзив и коментар' : 'Your Written Feedback'}
                </label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400"
                  placeholder={
                    language === 'bg'
                      ? 'Споделете впечатления за точността, оборудването, комуникацията и общото качество...'
                      : 'Tell other planners about punctuality, creativity, equipment, and overall impression...'
                  }
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-lg shadow-cyan-600/20 disabled:opacity-60 cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span>{language === 'bg' ? 'Публикуване...' : 'Publishing...'}</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>{language === 'bg' ? 'Публикувай проверен отзив' : 'Submit Verified Review'}</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Published Reviews Feed */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                {language === 'bg' ? 'Публикувани отзиви от общността' : 'Published Community Reviews'}
              </h2>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                {reviews.length} {language === 'bg' ? 'отзива' : 'reviews'}
              </span>
            </div>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium">
                    {language === 'bg' ? 'Все още няма публикувани отзиви.' : 'No published reviews yet.'}
                  </p>
                </div>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 bg-slate-50/70 rounded-2xl border border-slate-200/70 hover:border-slate-300 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={rev.customerAvatar}
                          alt=""
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-sm"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{rev.customerName}</span>
                            {rev.verified && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                {language === 'bg' ? 'Потвърден клиент' : 'Verified Client'}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400">
                            {rev.eventTitle} · {rev.date}
                          </span>
                        </div>
                      </div>
                      <RatingStars rating={rev.rating.overall} size="sm" />
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed mb-3">{rev.comment}</p>

                    {rev.businessReply && (
                      <div className="mt-3 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-indigo-900 mb-1">
                          <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{language === 'bg' ? 'Отговор от изпълнителя:' : 'Vendor Response:'}</span>
                        </div>
                        <p className="text-slate-600 leading-relaxed">{rev.businessReply.comment}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
