import React, { useState, useEffect } from 'react';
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
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="mb-4">
          <h1 className="fw-extrabold text-dark fs-2 mb-1">
            {language === 'bg' ? 'Отзиви и Оценки от Клиенти' : 'Customer Reviews & Ratings'}
          </h1>
          <p className="text-muted small mb-0">
            {language === 'bg'
              ? 'Оставете проверен отзив за вашите резервирани изпълнители и вижте отговорите им.'
              : 'Submit verified reviews for your booked vendors and view responses.'}
          </p>
        </div>

        <div className="row g-4">
          {/* Submit Review Box */}
          <div className="col-lg-5 col-12">
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
              <span className="badge bg-success rounded-pill px-3 py-1 mb-2">
                <i className="bi bi-shield-check me-1"></i>
                {language === 'bg' ? 'Проверен отзив от резервация' : 'Verified Booking Review'}
              </span>
              <h4 className="fw-bold text-dark mb-3">
                {language === 'bg' ? 'Оценете вашия изпълнител' : 'Rate Your Vendor'}
              </h4>

              <form onSubmit={handleReviewSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    {language === 'bg' ? 'Изберете потвърдена резервация' : 'Select Confirmed Booking'}
                  </label>
                  <select
                    className="form-select rounded-3"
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
                <div className="p-3 bg-light rounded-3 mb-3 border">
                  {criteria.map((c) => (
                    <div className="d-flex justify-content-between align-items-center mb-2" key={c.label}>
                      <span className="small text-dark fw-semibold">{c.label}</span>
                      <div className="d-flex gap-1 text-warning fs-6 cursor-pointer">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <i
                            key={star}
                            className={`bi ${star <= c.val ? 'bi-star-fill' : 'bi-star'} cursor-pointer`}
                            onClick={() => c.setVal(star)}
                          ></i>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    {language === 'bg' ? 'Вашият отзив и коментар' : 'Your Written Feedback'}
                  </label>
                  <textarea
                    className="form-control rounded-3"
                    rows={4}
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
                  className="btn btn-primary w-100 rounded-pill py-2.5 fw-bold shadow-sm"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? (language === 'bg' ? 'Публикуване...' : 'Publishing...')
                    : (language === 'bg' ? 'Публикувай проверен отзив' : 'Submit Verified Review')}
                </button>
              </form>
            </div>
          </div>

          {/* Published Reviews Feed */}
          <div className="col-lg-7 col-12">
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
              <h4 className="fw-bold text-dark mb-3">
                {language === 'bg' ? 'Публикувани отзиви от общността' : 'Published Community Reviews'}
              </h4>

              <div className="d-flex flex-column gap-3">
                {reviews.length === 0 ? (
                  <p className="text-muted py-3">
                    {language === 'bg' ? 'Все още няма публикувани отзиви.' : 'No published reviews yet.'}
                  </p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="p-3 bg-light rounded-3 border">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <img src={rev.customerAvatar} alt="" className="rounded-circle object-fit-cover" style={{ width: 42, height: 42 }} />
                          <div>
                            <div className="d-flex align-items-center gap-2">
                              <span className="fw-bold text-dark">{rev.customerName}</span>
                              {rev.verified && (
                                <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2 py-0.5" style={{ fontSize: '0.65rem' }}>
                                  {language === 'bg' ? 'Потвърдена резервация' : 'Verified Booking'}
                                </span>
                              )}
                            </div>
                            <span className="text-muted small">{rev.eventTitle} · {rev.date}</span>
                          </div>
                        </div>
                        <RatingStars rating={rev.rating.overall} size="sm" />
                      </div>

                      <p className="text-secondary small mb-2">{rev.comment}</p>

                      {rev.businessReply && (
                        <div className="p-2.5 rounded-2 bg-white border small ms-3">
                          <span className="fw-bold text-primary d-block small">
                            {language === 'bg' ? 'Отговор от изпълнителя:' : 'Vendor Response:'}
                          </span>
                          <span className="text-muted" style={{ fontSize: '0.8rem' }}>{rev.businessReply.comment}</span>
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
    </div>
  );
};
