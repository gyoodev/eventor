import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CATEGORIES } from '../../services/mockData';
import { storage } from '../../services/storageService';
import { BusinessCard } from '../../components/marketplace/BusinessCard';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { RatingStars } from '../../components/common/RatingStars';

export const CategoryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const category = CATEGORIES.find((c) => c.slug === slug) || CATEGORIES[1]; // fallback photography
  const businesses = storage.getBusinesses().filter(
    (b) => b.categoryId === category.id || b.categoryName.toLowerCase().includes(category.name.toLowerCase())
  );
  const reviews = storage.getReviews();

  const [selectedCity, setSelectedCity] = useState('');
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);

  const filteredBusinesses = selectedCity
    ? businesses.filter((b) => b.city === selectedCity)
    : businesses;

  const categoryFAQs = [
    {
      q: `How far in advance should I book ${category.name.toLowerCase()}?`,
      a: `For peak summer dates (May through September), most couples book top ${category.name.toLowerCase()} 6 to 12 months in advance. Early booking guarantees availability.`,
    },
    {
      q: `Are ${category.name.toLowerCase()} services covered by contracts and insurance?`,
      a: 'All verified providers on Eventor operate with transparent service contracts, clear cancellation terms, and verified commercial registration.',
    },
    {
      q: `How do payments work?`,
      a: 'You pay a secure 20% deposit via PayPal when accepting an offer. The deposit is held securely until the booking terms are finalized.',
    },
  ];

  return (
    <div className="pb-5">
      <RequestQuoteModal
        isOpen={isQuoteOpen}
        onClose={() => setIsQuoteOpen(false)}
        defaultCategory={category.name}
      />

      {/* Category Hero */}
      <section
        className="position-relative text-white py-6"
        style={{
          background: `linear-gradient(rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.85)), url(${category.image}) center/cover no-repeat`,
        }}
      >
        <div className="container py-4">
          <div className="max-w-2xl">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Link to="/businesses" className="text-white-50 text-decoration-none small">
                Categories
              </Link>
              <span className="text-white-50">/</span>
              <span className="text-white small fw-bold">{category.name}</span>
            </div>

            <div className="d-flex align-items-center gap-3 mb-2">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center bg-primary text-white"
                style={{ width: 50, height: 50 }}
              >
                <i className={`bi ${category.icon} fs-4`}></i>
              </div>
              <h1 className="display-4 fw-extrabold text-white mb-0">{category.name}</h1>
            </div>

            <p className="lead text-white-75 mb-4" style={{ maxWidth: 620 }}>
              {category.description}
            </p>

            <div className="d-flex flex-wrap gap-3">
              <button
                className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm d-inline-flex align-items-center gap-2"
                onClick={() => setIsQuoteOpen(true)}
              >
                <i className="bi bi-send-fill"></i>
                <span>Request Quotes in {category.name}</span>
              </button>

              <select
                className="form-select rounded-pill px-3 py-2 fw-semibold text-dark shadow-xs"
                style={{ width: 180 }}
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                <option value="">All Locations</option>
                <option value="Sofia">Sofia</option>
                <option value="Plovdiv">Plovdiv</option>
                <option value="Varna">Varna</option>
                <option value="Burgas">Burgas</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Providers Section */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h3 className="fw-extrabold text-dark mb-1">
                Top Rated {category.name} {selectedCity && `in ${selectedCity}`}
              </h3>
              <p className="text-muted small mb-0">
                {filteredBusinesses.length} verified businesses available for bookings
              </p>
            </div>
          </div>

          <div className="row g-4 mb-5">
            {filteredBusinesses.length === 0 ? (
              <div className="col-12 text-center py-5 bg-white rounded-4 border">
                <i className="bi bi-geo-alt-fill text-muted fs-1 mb-2 d-block"></i>
                <h5>No providers found for this specific city</h5>
                <p className="text-muted small">Try switching back to "All Locations" or submit a custom request.</p>
                <button className="btn btn-primary rounded-pill px-4" onClick={() => setSelectedCity('')}>
                  View All Locations
                </button>
              </div>
            ) : (
              filteredBusinesses.map((biz) => (
                <div className="col-xl-3 col-lg-4 col-md-6 col-12" key={biz.id}>
                  <BusinessCard business={biz} />
                </div>
              ))
            )}
          </div>

          {/* Verified Customer Reviews */}
          <div className="bg-white rounded-4 p-4 p-md-5 border border-light shadow-sm mb-5">
            <h4 className="fw-extrabold text-dark mb-4">Recent Verified Customer Reviews</h4>
            <div className="row g-4">
              {reviews.slice(0, 2).map((rev) => (
                <div className="col-md-6 col-12" key={rev.id}>
                  <div className="p-3 rounded-3 bg-light border h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={rev.customerAvatar}
                            alt={rev.customerName}
                            className="rounded-circle object-fit-cover"
                            style={{ width: 40, height: 40 }}
                          />
                          <div>
                            <span className="fw-bold text-dark small d-block">{rev.customerName}</span>
                            <span className="text-muted small" style={{ fontSize: '0.75rem' }}>{rev.eventTitle}</span>
                          </div>
                        </div>
                        <RatingStars rating={rev.rating.overall} size="sm" />
                      </div>
                      <p className="text-secondary small fst-italic mb-3">"{rev.comment}"</p>
                    </div>

                    {rev.businessReply && (
                      <div className="p-2.5 rounded-2 bg-white border border-light-subtle small">
                        <span className="fw-bold text-primary d-block small">Business Response:</span>
                        <span className="text-muted" style={{ fontSize: '0.8rem' }}>{rev.businessReply.comment}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div className="bg-white rounded-4 p-4 p-md-5 border border-light shadow-sm">
            <h4 className="fw-extrabold text-dark mb-4">Frequently Asked Questions about {category.name}</h4>
            <div className="accordion accordion-flush" id="categoryFaqAccordion">
              {categoryFAQs.map((faq, index) => (
                <div className="accordion-item" key={index}>
                  <h2 className="accordion-header" id={`faq-h-${index}`}>
                    <button
                      className="accordion-button collapsed fw-bold text-dark"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#faq-c-${index}`}
                      aria-expanded="false"
                      aria-controls={`faq-c-${index}`}
                    >
                      {faq.q}
                    </button>
                  </h2>
                  <div
                    id={`faq-c-${index}`}
                    className="accordion-collapse collapse"
                    aria-labelledby={`faq-h-${index}`}
                    data-bs-parent="#categoryFaqAccordion"
                  >
                    <div className="accordion-body text-secondary small" style={{ lineHeight: 1.6 }}>
                      {faq.a}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
