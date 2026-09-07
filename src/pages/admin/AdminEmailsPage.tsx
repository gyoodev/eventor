import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { EmailTemplate } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { 
  Mail, 
  Send, 
  Eye, 
  Check, 
  Code2, 
  Sparkles, 
  CalendarCheck, 
  Coins, 
  ThumbsUp, 
  Inbox
} from 'lucide-react';

export const AdminEmailsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [templates, setTemplates] = useState<EmailTemplate[]>(() => storage.getEmailTemplates());
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(templates[0]?.id || 'welcome');

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0];
  const [subject, setSubject] = useState(selectedTemplate?.subject || '');
  const [body, setBody] = useState(selectedTemplate?.body || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setTemplates(storage.getEmailTemplates());
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (selectedTemplate) {
      setSubject(selectedTemplate.subject);
      setBody(selectedTemplate.body);
    }
  }, [selectedTemplateId]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplate) return;

    setIsSaving(true);
    const updated: EmailTemplate = {
      ...selectedTemplate,
      subject,
      body,
      updatedAt: new Date().toISOString(),
    };

    storage.saveEmailTemplate(updated);
    storage.logAdminAction(
      'EMAIL_TEMPLATE_UPDATE',
      updated.name,
      'SUCCESS',
      { templateId: updated.id, subject: updated.subject }
    );
    setIsSaving(false);
    showToast(
      isBg
        ? `Шаблонът "${updated.name}" беше успешно запазен!`
        : `Template "${updated.name}" was saved successfully!`,
      'success'
    );
  };

  const handleSendTest = () => {
    const adminUser = storage.getCurrentUser();
    showToast(
      isBg
        ? `Тестов имейл за "${selectedTemplate?.name}" беше изпратен на ${adminUser?.email || 'admin@eventor.bg'}!`
        : `Test email for "${selectedTemplate?.name}" sent to ${adminUser?.email || 'admin@eventor.bg'}!`,
      'info'
    );
  };

  const renderPreview = () => {
    if (!body) return '';
    return body
      .replace(/\{user_name\}/g, 'Иван Иванов')
      .replace(/\{event_title\}/g, 'Сватбено тържество в София')
      .replace(/\{amount\}/g, '1,500.00 EUR')
      .replace(/\{vendor_name\}/g, 'Studio Lumière')
      .replace(/\{booking_id\}/g, 'BK-2026-8841');
  };

  const getTemplateIcon = (id: string) => {
    if (id === 'welcome') return ThumbsUp;
    if (id.includes('booking')) return CalendarCheck;
    if (id.includes('escrow') || id.includes('payment')) return Coins;
    return Mail;
  };

  return (
    <div className="min-h-[85vh] bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <AdminSidebar />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Имейл Шаблони и Системни Известия' : 'Email Templates & Notifications'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Персонализирайте транзакционните съобщения за регистрация, резервации и плащания.'
                      : 'Customize automated emails for user onboarding, quote updates, and escrow transactions.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-2xs text-xs font-semibold text-slate-600 self-start sm:self-auto">
              <Inbox className="w-4 h-4 text-cyan-600" />
              <span>{templates.length} {isBg ? 'шаблона' : 'templates'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Template list navigation */}
            <div className="md:col-span-4">
              <div className="bg-white rounded-3xl p-4 shadow-xs border border-slate-200/80">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 px-2">
                  {isBg ? 'Системни шаблони' : 'Available Templates'}
                </h3>
                <div className="space-y-1.5">
                  {templates.map((t) => {
                    const isSelected = selectedTemplateId === t.id;
                    const IconComponent = getTemplateIcon(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-left text-xs transition-all ${
                          isSelected
                            ? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white font-semibold shadow-xs'
                            : 'text-slate-700 hover:bg-slate-50 font-medium'
                        }`}
                        onClick={() => setSelectedTemplateId(t.id)}
                      >
                        <IconComponent className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                        <span className="truncate">{t.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Template Editor & Preview */}
            <div className="md:col-span-8">
              {selectedTemplate && (
                <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{selectedTemplate.name}</h3>
                      <span className="font-mono text-2xs text-slate-400">ID: {selectedTemplate.id}</span>
                    </div>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-cyan-500 text-xs font-semibold text-slate-600 hover:text-cyan-600 hover:bg-cyan-50/40 transition-all self-start sm:self-auto"
                      onClick={handleSendTest}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isBg ? 'Изпрати тест' : 'Send Test'}</span>
                    </button>
                  </div>

                  <form onSubmit={handleSave}>
                    <div className="space-y-4 mb-6">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Тема на имейла (Subject)' : 'Email Subject'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {isBg ? 'Налични променливи (кликнете за добавяне)' : 'Dynamic Variables (click to insert)'}
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedTemplate.variables.map((v) => (
                            <button
                              type="button"
                              key={v}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-cyan-50 text-slate-600 hover:text-cyan-700 border border-slate-200 hover:border-cyan-200 text-2xs font-mono font-medium transition-all"
                              onClick={() => {
                                setBody((prev) => `${prev} {${v}}`);
                                showToast(`Добавено {${v}}`, 'info');
                              }}
                            >
                              <Code2 className="w-3 h-3 text-cyan-600" />
                              <span>+{`{${v}}`}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Съдържание на съобщението' : 'Template Body Text'}
                        </label>
                        <textarea
                          className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all leading-relaxed"
                          rows={7}
                          value={body}
                          onChange={(e) => setBody(e.target.value)}
                          required
                        />
                      </div>

                      {/* Live Preview Box */}
                      <div className="rounded-2xl bg-slate-50/80 border border-slate-200/80 p-4">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2">
                          <Eye className="w-4 h-4 text-slate-400" />
                          <span>{isBg ? 'Визуализация в реално време' : 'Live Preview'}</span>
                        </div>
                        <div className="font-bold text-slate-900 text-xs mb-1.5">{subject}</div>
                        <div className="bg-white p-3.5 rounded-xl border border-slate-200/70 text-xs text-slate-600 whitespace-pre-wrap leading-relaxed shadow-2xs">
                          {renderPreview()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 rounded-xl shadow-xs transition-all active:scale-95 disabled:opacity-60"
                        disabled={isSaving}
                      >
                        <Check className="w-4 h-4" />
                        <span>
                          {isSaving
                            ? isBg
                              ? 'Запазване...'
                              : 'Saving...'
                            : isBg
                            ? 'Запази шаблона'
                            : 'Save Template'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
