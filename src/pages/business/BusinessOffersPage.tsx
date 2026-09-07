import React, { useState, useEffect } from 'react';
import {
  Send,
  CheckCircle2,
  Clock,
  Inbox,
  Calendar,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { BusinessOffer } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessOffersPage: React.FC = () => {
  const { language } = useTranslation();
  const [offers, setOffers] = useState<BusinessOffer[]>(storage.getOffers());

  useEffect(() => {
    return storage.subscribe(() => {
      setOffers(storage.getOffers());
    });
  }, []);

  const isBg = language === 'bg';

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-xs font-bold tracking-wide uppercase mb-3">
              <Send className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isBg ? 'Изпратени предложения' : 'Sent Proposals'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
              {isBg ? 'Изпратени оферти и предложения' : 'Sent Proposals & Offers'}
            </h1>
            <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
              {isBg
                ? 'Проследявайте статуса на предложенията и отговорите от клиенти.'
                : 'Track proposal statuses, terms, and customer acceptance in real time.'}
            </p>
          </div>

          <span className="px-3.5 py-1.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200/60">
            {offers.length} {isBg ? 'оферти' : 'proposals'}
          </span>
        </div>

        {/* Offers Grid */}
        {offers.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Inbox className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {isBg ? 'Все още нямате изпратени оферти' : 'No Proposals Sent Yet'}
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              {isBg
                ? 'Прегледайте клиентските запитвания (Leads) и изпратете първото си персонализирано предложение.'
                : 'Browse qualified customer leads and submit your first custom proposal to start winning bookings.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {offers.map((off) => (
              <div
                key={off.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm hover:border-cyan-500/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-lg tracking-tight mb-1.5">
                        {off.requestEventTitle}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-medium">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-rose-500" />
                          <span>{off.requestCity}</span>
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                          <span>{off.requestDate}</span>
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {off.durationHours} {isBg ? 'ч покритие' : 'h coverage'}
                          </span>
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                        off.status === 'Accepted'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {off.status === 'Accepted' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      <span>{isBg ? (off.status === 'Accepted' ? 'Приета' : 'Изпратена') : off.status}</span>
                    </span>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3 mb-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        {isBg ? 'Оферирана цена' : 'Quoted Price'}
                      </span>
                      <span className="text-xl font-black text-cyan-600 font-mono">€{off.price}</span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{off.description}</p>

                    <div className="pt-2 border-t border-slate-200/60">
                      <ul className="space-y-1.5 text-xs text-slate-700 font-medium">
                        {off.includedServices.map((s, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-[11px] text-slate-400 font-medium">
                  <span>
                    {isBg ? 'Изпратена на' : 'Sent on'} {off.createdAt}
                  </span>
                  <span>
                    {isBg ? 'Валидна до' : 'Valid until'} {off.validUntil}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
