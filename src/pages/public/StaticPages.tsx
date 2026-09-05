import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SUBSCRIPTION_PLANS } from '../../services/mockData';
import { useToast } from '../../components/common/ToastContext';
import { storage } from '../../services/storageService';
import { PayPalCheckoutModal, PayPalSuccessResult } from '../../components/common/PayPalCheckoutModal';
import { PayPalCheckoutItem } from '../../types';

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-5">
          <span className="badge bg-primary rounded-pill px-3 py-1 mb-2">How It Works</span>
          <h1 className="display-5 fw-extrabold text-dark tracking-tight mb-2">
            Effortless Planning. Verified Professionals.
          </h1>
          <p className="text-muted lead fs-6">
            Eventor seamlessly bridges private & corporate event hosts with Europe's premier event vendors.
          </p>
        </div>

        {/* Customer Flow */}
        <div className="bg-white rounded-4 p-5 shadow-sm border border-light mb-5">
          <h3 className="fw-extrabold text-dark mb-4 text-center">For Event Planners & Customers</h3>
          <div className="row g-4">
            {[
              { num: '1', title: 'Create Event Workspace', desc: 'Specify event type (Wedding, Birthday, Corporate), guest count, city, and target budget.' },
              { num: '2', title: 'Request Service Quotes', desc: 'Broadcast requirements to top local photographers, caterers, DJs, and venues.' },
              { num: '3', title: 'Compare Side-by-Side', desc: 'Review prices, included deliverables, past client reviews, and response times in our comparison matrix.' },
              { num: '4', title: 'Book with Escrow Protection', desc: 'Lock in your booking with a 20% deposit held securely via PayPal until the event.' },
            ].map((s) => (
              <div className="col-md-3 col-6" key={s.num}>
                <div className="p-3 rounded-3 bg-light text-center h-100">
                  <div className="display-4 fw-extrabold text-primary mb-2">{s.num}</div>
                  <h6 className="fw-bold text-dark mb-2">{s.title}</h6>
                  <p className="text-muted small mb-0">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Business Flow */}
        <div className="bg-white rounded-4 p-5 shadow-sm border border-light">
          <h3 className="fw-extrabold text-dark mb-4 text-center">For Businesses & Freelancers</h3>
          <div className="row g-4">
            {[
              { num: '1', title: 'Build Profile & Portfolio', desc: 'Showcase your photo galleries, packages, pricing, service areas, and company credentials.' },
              { num: '2', title: 'Receive Matched Leads', desc: 'Get instant notifications when customers in your category and location submit requests.' },
              { num: '3', title: 'Send Offers in Under 60s', desc: 'Use our streamlined mobile-first creator to send professional offers with custom deliverables.' },
              { num: '4', title: 'Get Confirmed Bookings', desc: 'Receive instant deposit payout notifications, sync dates to your calendar, and grow client reviews.' },
            ].map((s) => (
              <div className="col-md-3 col-6" key={s.num}>
                <div className="p-3 rounded-3 bg-light text-center h-100">
                  <div className="display-4 fw-extrabold text-secondary mb-2">{s.num}</div>
                  <h6 className="fw-bold text-dark mb-2">{s.title}</h6>
                  <p className="text-muted small mb-0">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PricingPage: React.FC = () => {
  const { showToast } = useToast();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPlanItem, setSelectedPlanItem] = useState<PayPalCheckoutItem | null>(null);

  const handleUpgrade = (plan: typeof SUBSCRIPTION_PLANS[0]) => {
    if (plan.priceMonthly === 0) {
      showToast('Enrolled in Free tier forever!', 'info');
      return;
    }

    const calculatedPrice = billingCycle === 'yearly' ? Math.round(plan.priceMonthly * 0.8 * 12) : plan.priceMonthly;
    const checkoutItem: PayPalCheckoutItem = {
      id: `sub-${plan.tier}`,
      type: 'SUBSCRIPTION',
      name: `Eventor ${plan.name} Membership`,
      purchaseDescription: `Eventor Business SaaS Membership: ${plan.name} (${billingCycle === 'yearly' ? 'Annual Billing with 20% Discount' : 'Monthly Billing'}). Includes unlimited RFQ replies, verified badge, priority listing.`,
      totalPrice: calculatedPrice,
      depositAmount: calculatedPrice,
      platformFee: 0,
      category: 'Business Membership',
      billingCycle,
    };
    setSelectedPlanItem(checkoutItem);
  };

  const handlePaymentSuccess = (result: PayPalSuccessResult) => {
    showToast(`PayPal Subscription confirmed! ${result.purchaseDescription}`, 'success');
    setSelectedPlanItem(null);
  };

  return (
    <div className="py-5 bg-light">
      <PayPalCheckoutModal
        isOpen={!!selectedPlanItem}
        onClose={() => setSelectedPlanItem(null)}
        customItem={selectedPlanItem}
        onSuccess={handlePaymentSuccess}
      />

      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-5">
          <span className="badge bg-success rounded-pill px-3 py-1 mb-2">Business Membership</span>
          <h1 className="display-5 fw-extrabold text-dark tracking-tight mb-2">
            Supercharge Your Event Bookings
          </h1>
          <p className="text-muted lead fs-6">
            Transparent pricing designed for independent freelancers, studios, and luxury venues.
          </p>

          {/* Billing Cycle Selector */}
          <div className="d-inline-flex align-items-center bg-white p-1.5 rounded-pill shadow-xs border mt-3">
            <button
              className={`btn btn-sm rounded-pill px-3 fw-bold ${billingCycle === 'monthly' ? 'btn-primary' : 'btn-light border-0 text-muted'}`}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly Billing
            </button>
            <button
              className={`btn btn-sm rounded-pill px-3 fw-bold ${billingCycle === 'yearly' ? 'btn-primary' : 'btn-light border-0 text-muted'}`}
              onClick={() => setBillingCycle('yearly')}
            >
              Annual Billing <span className="badge bg-warning text-dark ms-1">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="row g-4 justify-content-center mb-5">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <div className="col-lg-4 col-md-6 col-12" key={plan.tier}>
              <div
                className={`card h-100 border-0 rounded-4 shadow-sm bg-white p-4 d-flex flex-column ${
                  plan.isPopular ? 'border-2 border-primary position-relative' : ''
                }`}
                style={{ border: plan.isPopular ? '2px solid #0D8DB8' : undefined }}
              >
                {plan.isPopular && (
                  <span
                    className="position-absolute top-0 start-50 translate-middle badge bg-primary text-white rounded-pill px-3 py-1 fw-bold shadow-xs"
                    style={{ fontSize: '0.75rem' }}
                  >
                    MOST POPULAR
                  </span>
                )}

                <div className="mb-3">
                  <h5 className="fw-bold text-dark mb-1">{plan.name}</h5>
                  <div className="d-flex align-items-baseline gap-1 my-2">
                    <span className="display-5 fw-extrabold text-dark">
                      €{billingCycle === 'yearly' ? Math.round(plan.priceMonthly * 0.8) : plan.priceMonthly}
                    </span>
                    <span className="text-muted small">/ month</span>
                  </div>
                  <span className="text-muted small">
                    {plan.priceMonthly === 0 ? 'Free forever' : 'Secure PayPal Billing · Cancel anytime'}
                  </span>
                </div>

                <hr className="border-light-subtle my-2" />

                <ul className="list-unstyled d-flex flex-column gap-2.5 my-3 flex-grow-1 small">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="d-flex align-items-center gap-2 text-secondary">
                      <i className="bi bi-check-circle-fill text-success fs-6"></i>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  className={`btn rounded-pill py-2.5 fw-bold w-100 mt-auto ${
                    plan.isPopular ? 'btn-primary shadow-sm' : 'btn-outline-dark'
                  }`}
                  onClick={() => handleUpgrade(plan)}
                >
                  {plan.priceMonthly === 0 ? 'Get Started Free' : `Choose ${plan.name} with PayPal`}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const FAQPage: React.FC = () => {
  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-5">
          <h1 className="display-5 fw-extrabold text-dark tracking-tight mb-2">Frequently Asked Questions</h1>
          <p className="text-muted">Everything you need to know about Eventor marketplace and booking security.</p>
        </div>

        <div className="max-w-3xl mx-auto bg-white rounded-4 p-4 p-md-5 border border-light shadow-sm">
          <div className="accordion accordion-flush" id="generalFaq">
            {[
              {
                q: 'How does the deposit payment system protect customers?',
                a: 'When you accept an offer, your 20% deposit is held in escrow through PayPal. The business is only paid out once the service milestones and booking agreements are confirmed.',
              },
              {
                q: 'How does Eventor verify businesses?',
                a: 'Businesses submit national company registration numbers, professional insurance, identity documents, and portfolio proofs. Our admin compliance team validates every provider before granting the ✓ VERIFIED badge.',
              },
              {
                q: 'What happens if a vendor cancels?',
                a: 'In the rare event of vendor cancellation, your deposit is 100% refunded immediately, and our concierge assistance team helps you re-book alternative verified providers immediately.',
              },
              {
                q: 'Can businesses respond to customer reviews?',
                a: 'Yes, transparent dialogue is fundamental. Businesses can submit formal replies to reviews, and only customers with completed, paid bookings can submit verified ratings.',
              },
            ].map((faq, i) => (
              <div className="accordion-item" key={i}>
                <h2 className="accordion-header" id={`gen-h-${i}`}>
                  <button
                    className="accordion-button collapsed fw-bold text-dark"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#gen-c-${i}`}
                  >
                    {faq.q}
                  </button>
                </h2>
                <div id={`gen-c-${i}`} className="accordion-collapse collapse" data-bs-parent="#generalFaq">
                  <div className="accordion-body text-secondary small" style={{ lineHeight: 1.6 }}>
                    {faq.a}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="max-w-3xl mx-auto text-center mb-5">
          <h1 className="display-5 fw-extrabold text-dark tracking-tight mb-3">
            Connecting Memorable Moments with Master Craftsmen
          </h1>
          <p className="lead text-secondary">
            Founded to eliminate the chaos of planning celebrations, Eventor unites verified photographers, world-class venues, DJs, and culinary artists under one intuitive platform.
          </p>
        </div>

        <div className="row g-4 mb-5">
          {[
            { num: '12,400+', lbl: 'Events Planned' },
            { num: '1,640+', lbl: 'Verified Providers' },
            { num: '98.8%', lbl: 'Satisfaction Score' },
            { num: '€2.4M+', lbl: 'Gross Bookings Coordinated' },
          ].map((stat, idx) => (
            <div className="col-md-3 col-6" key={idx}>
              <div className="p-4 bg-white rounded-4 border text-center shadow-xs">
                <div className="display-6 fw-extrabold text-primary mb-1">{stat.num}</div>
                <div className="text-muted small fw-semibold">{stat.lbl}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
