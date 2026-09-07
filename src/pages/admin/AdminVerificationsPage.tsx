import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  FileText,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Clock,
  Building2,
  Phone,
  Mail,
  Globe,
  FileCode,
} from 'lucide-react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { VerificationApplication } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const AdminVerificationsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [verifications, setVerifications] = useState<VerificationApplication[]>(storage.getVerifications());
  const { showToast } = useToast();

  useEffect(() => {
    return storage.subscribe(() => {
      setVerifications(storage.getVerifications());
    });
  }, []);

  const handleApprove = (v: VerificationApplication) => {
    storage.updateVerificationStatus(
      v.id,
      'VERIFIED',
      isBg ? 'Потвърден спрямо Търговския регистър на Република България.' : 'Verified against Bulgarian Commercial Registry.'
    );
    showToast(
      isBg
        ? `Бизнес профилът ${v.businessName} е одобрен! Получи значка ✓ ВЕРИФИЦИРАН.`
        : `Approved ${v.businessName}! Business now has ✓ VERIFIED badge.`,
      'success'
    );
  };

  const handleReject = (v: VerificationApplication) => {
    storage.updateVerificationStatus(
      v.id,
      'REJECTED',
      isBg ? 'Непълни документи или несъответствие с Търговския регистър.' : 'Documents incomplete or mismatched registry data.'
    );
    showToast(
      isBg ? `Отхвърлена верификация за ${v.businessName}` : `Rejected verification for ${v.businessName}`,
      'danger'
    );
  };

  const getStatusBadge = (status: string) => {
    if (status === 'VERIFIED') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>{isBg ? 'ВЕРИФИЦИРАН' : 'VERIFIED'}</span>
        </span>
      );
    }
    if (status === 'PENDING') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
          <Clock className="w-3.5 h-3.5 text-amber-600" />
          <span>{isBg ? 'В ОЧАКВАНЕ' : 'PENDING'}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
        <XCircle className="w-3.5 h-3.5 text-rose-600" />
        <span>{isBg ? 'ОТХВЪРЛЕН' : 'REJECTED'}</span>
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3">
            <AdminSidebar />
          </div>

          <div className="lg:col-span-9 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
                  {isBg ? 'Опашка за Верификация на Бизнеси' : 'Business Verification Queue'}
                </h1>
                <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
                  {isBg
                    ? 'Преглед на подадените фирмени документи и издаване на официална значка за доверие.'
                    : 'Review submitted trade register documentation and assign official verified trust badges.'}
                </p>
              </div>

              <span className="px-3.5 py-1.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200/60">
                {verifications.length} {isBg ? 'заявления' : 'applications'}
              </span>
            </div>

            <div className="space-y-4">
              {verifications.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:border-cyan-500/30 transition-all space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-black text-slate-900">{v.businessName}</h3>
                        {getStatusBadge(v.status)}
                      </div>
                      <span className="text-xs text-slate-400 mt-1 block">
                        {isBg ? `Подадено на ${v.createdAt}` : `Submitted on ${v.createdAt}`}
                      </span>
                    </div>

                    {v.status === 'PENDING' ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="px-4 py-2 rounded-2xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 transition cursor-pointer"
                          onClick={() => handleReject(v)}
                        >
                          {isBg ? 'Отхвърли молбата' : 'Reject Application'}
                        </button>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition shadow-sm cursor-pointer"
                          onClick={() => handleApprove(v)}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{isBg ? 'Одобри и издай значка' : 'Approve & Grant Badge'}</span>
                        </button>
                      </div>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200/60">
                        {isBg ? 'Обработено' : 'Processed'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200/60 text-xs">
                    <div>
                      <span className="text-slate-400 block mb-0.5">{isBg ? 'Юридическо лице:' : 'Legal Entity Name:'}</span>
                      <strong className="text-slate-900 font-bold">{v.companyName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">{isBg ? 'ЕИК / БУЛСТАТ:' : 'UIC / Registry #:'}</span>
                      <strong className="text-slate-900 font-mono font-bold">{v.registrationNumber}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">{isBg ? 'Телефон:' : 'Phone:'}</span>
                      <span className="text-slate-700 font-medium">{v.phone}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">{isBg ? 'Уебсайт:' : 'Website:'}</span>
                      <a
                        href={v.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-cyan-600 hover:underline font-semibold truncate block"
                      >
                        {v.website}
                      </a>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">
                      {isBg ? 'Прикачени документи за съответствие:' : 'Uploaded Compliance Documents:'}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(v.documents || []).map((doc, idx) => (
                        <div
                          key={idx}
                          className="px-3 py-2 rounded-2xl bg-white border border-slate-200/70 flex items-center gap-2 text-xs shadow-2xs"
                        >
                          <FileText className="w-4 h-4 text-rose-500" />
                          <span className="font-medium text-slate-800">{doc}</span>
                          <button
                            type="button"
                            className="text-cyan-600 hover:text-cyan-700 font-bold text-[11px] ml-1 cursor-pointer"
                            onClick={() =>
                              showToast(isBg ? `Отваряне на ${doc}...` : `Opening ${doc}...`, 'info')
                            }
                          >
                            {isBg ? 'Преглед' : 'Inspect'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
