import React, { useState } from 'react';
import { CustomerEvent, EventTimelineItem } from '../../types';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

interface TimelineTrackerProps {
  event: CustomerEvent;
}

export const TimelineTracker: React.FC<TimelineTrackerProps> = ({ event }) => {
  const { language } = useTranslation();
  const { showToast } = useToast();
  const [timeline, setTimeline] = useState<EventTimelineItem[]>(event.timeline || []);
  const [time, setTime] = useState('19:00');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newItem: EventTimelineItem = {
      id: `tl-${Date.now()}`,
      time,
      title: title.trim(),
      description: description.trim() || undefined,
    };

    // Keep sorted by time
    const updated = [...timeline, newItem].sort((a, b) => a.time.localeCompare(b.time));
    setTimeline(updated);
    storage.saveEvent({ ...event, timeline: updated });
    showToast(language === 'bg' ? `Добавен ${time} - ${title} в графика` : `Added ${time} - ${title} to timeline`, 'success');
    setTitle('');
    setDescription('');
  };

  const handleDeleteItem = (id: string) => {
    const updated = timeline.filter((t) => t.id !== id);
    setTimeline(updated);
    storage.saveEvent({ ...event, timeline: updated });
  };

  return (
    <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
        <div>
          <h5 className="fw-bold text-dark mb-0">
            {language === 'bg' ? 'Дневен график и таймлайн на събитието' : 'Event Day Schedule & Timeline'}
          </h5>
          <span className="text-muted small">
            {language === 'bg'
              ? 'Координирайте часовете и етапите между вас, локацията и всички изпълнители.'
              : 'Coordinate seamless timing between you, your venue, and your vendors.'}
          </span>
        </div>
        <span className="badge bg-primary-subtle text-primary fw-bold px-3 py-1.5 rounded-pill">
          {language === 'bg' ? `${timeline.length} планирани етапа` : `${timeline.length} Milestones Scheduled`}
        </span>
      </div>

      {/* Timeline Steps */}
      <div className="position-relative ps-4 mb-4 border-start border-2 border-primary-subtle ms-3">
        {timeline.map((item) => (
          <div key={item.id} className="position-relative mb-4">
            {/* Dot Indicator */}
            <div
              className="position-absolute rounded-circle bg-primary"
              style={{
                width: 14,
                height: 14,
                left: -32,
                top: 4,
                border: '3px solid white',
                boxShadow: '0 0 0 2px #0D8DB8',
              }}
            ></div>

            <div className="p-3 bg-light rounded-3 border d-flex align-items-start justify-content-between">
              <div>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="badge bg-dark text-white fw-bold px-2.5 py-1 rounded" style={{ fontSize: '0.8rem' }}>
                    {item.time}
                  </span>
                  <h6 className="fw-bold text-dark mb-0">{item.title}</h6>
                </div>
                {item.description && <p className="text-muted small mb-0">{item.description}</p>}
              </div>

              <button
                className="btn btn-sm btn-link text-muted p-0 ms-2"
                onClick={() => handleDeleteItem(item.id)}
                title={language === 'bg' ? 'Премахни етап' : 'Remove milestone'}
              >
                <i className="bi bi-trash"></i>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add New Timeline Milestone */}
      <form onSubmit={handleAddItem} className="pt-3 border-top">
        <h6 className="fw-bold text-dark mb-3">
          {language === 'bg' ? 'Добави етап към графика' : 'Add Event Milestone'}
        </h6>
        <div className="row g-2 align-items-center">
          <div className="col-md-2 col-4">
            <input
              type="time"
              className="form-control rounded-3"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4 col-8">
            <input
              type="text"
              className="form-control rounded-3"
              placeholder={language === 'bg' ? 'Заглавие на етап (напр. Речи, Торта)' : 'Milestone title (e.g. Speeches)'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="col-md-4 col-12">
            <input
              type="text"
              className="form-control rounded-3"
              placeholder={language === 'bg' ? 'Бележки / инструкции за изпълнителите' : 'Notes / instructions for vendors'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="col-md-2 col-12">
            <button type="submit" className="btn btn-primary rounded-pill w-100 fw-semibold">
              <i className="bi bi-plus-lg me-1"></i> {language === 'bg' ? 'Добави' : 'Add'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
