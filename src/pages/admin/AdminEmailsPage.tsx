import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { EmailTemplate } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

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

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          <div className="col-lg-9 col-12">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
              <div>
                <h2 className="fw-extrabold text-dark mb-1">
                  {isBg ? 'Имейл Шаблони и Системни Известия' : 'Email Templates & System Notifications'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Персонализирайте транзакционните съобщения за регистрация, резервации и плащания.'
                    : 'Customize automated emails for user onboarding, quote updates, and escrow transactions.'}
                </p>
              </div>
            </div>

            <div className="row g-4">
              {/* Template list navigation */}
              <div className="col-md-4 col-12">
                <div className="card border-0 rounded-4 shadow-sm bg-white p-3">
                  <h6 className="fw-bold text-dark mb-3 px-2">
                    {isBg ? 'Системни шаблони' : 'Available Templates'}
                  </h6>
                  <div className="list-group list-group-flush gap-1">
                    {templates.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={`list-group-item list-group-item-action rounded-3 border-0 py-2.5 px-3 text-start transition-all ${
                          selectedTemplateId === t.id
                            ? 'bg-primary text-white fw-bold shadow-xs'
                            : 'hover-bg-light text-dark'
                        }`}
                        onClick={() => setSelectedTemplateId(t.id)}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <i
                            className={`bi ${
                              t.id === 'welcome'
                                ? 'bi-hand-thumbs-up'
                                : t.id.includes('booking')
                                ? 'bi-calendar-check'
                                : t.id.includes('escrow')
                                ? 'bi-cash-coin'
                                : 'bi-envelope'
                            }`}
                          ></i>
                          <span className="small">{t.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Template Editor & Preview */}
              <div className="col-md-8 col-12">
                {selectedTemplate && (
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3 pb-2 border-bottom">
                      <div>
                        <h5 className="fw-bold text-dark mb-0">{selectedTemplate.name}</h5>
                        <small className="text-muted font-monospace">ID: {selectedTemplate.id}</small>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm rounded-pill px-3"
                        onClick={handleSendTest}
                      >
                        <i className="bi bi-send me-1"></i>
                        {isBg ? 'Изпрати тест' : 'Send Test'}
                      </button>
                    </div>

                    <form onSubmit={handleSave}>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Тема на имейла (Subject)' : 'Email Subject'}
                        </label>
                        <input
                          type="text"
                          className="form-control rounded-3"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Налични променливи' : 'Dynamic Variables'}
                        </label>
                        <div className="d-flex flex-wrap gap-1.5">
                          {selectedTemplate.variables.map((v) => (
                            <span
                              key={v}
                              className="badge bg-light text-primary border font-monospace px-2 py-1 cursor-pointer"
                              title={isBg ? 'Кликнете, за да копирате' : 'Click to copy'}
                              onClick={() => {
                                setBody((prev) => `${prev} {${v}}`);
                                showToast(`Добавено {${v}}`, 'info');
                              }}
                              style={{ cursor: 'pointer' }}
                            >
                              +{`{${v}}`}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mb-4">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Съдържание на съобщението' : 'Template Body Text'}
                        </label>
                        <textarea
                          className="form-control rounded-3 font-monospace small"
                          rows={7}
                          value={body}
                          onChange={(e) => setBody(e.target.value)}
                          required
                        ></textarea>
                      </div>

                      {/* Live Preview Box */}
                      <div className="mb-4 p-3 bg-light rounded-3 border">
                        <div className="d-flex align-items-center gap-1.5 text-muted small fw-bold mb-2">
                          <i className="bi bi-eye"></i>
                          <span>{isBg ? 'Визуализация в реално време' : 'Live Preview'}</span>
                        </div>
                        <div className="fw-bold text-dark mb-1 small">{subject}</div>
                        <div
                          className="bg-white p-3 rounded-2 border text-secondary small"
                          style={{ whiteSpace: 'pre-wrap' }}
                        >
                          {renderPreview()}
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-2">
                        <button
                          type="submit"
                          className="btn btn-primary rounded-pill px-4 py-2 fw-semibold shadow-xs"
                          disabled={isSaving}
                        >
                          <i className="bi bi-check2-circle me-1.5"></i>
                          {isSaving
                            ? isBg
                              ? 'Запазване...'
                              : 'Saving...'
                            : isBg
                            ? 'Запази шаблона'
                            : 'Save Template'}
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
    </div>
  );
};
