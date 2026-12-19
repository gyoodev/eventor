import React, { useState } from 'react';
import { CustomerEvent, EventTimelineItem } from '../../types';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { Clock, Plus, Trash2, CalendarClock } from 'lucide-react';
import { IconOrb } from '../ui/AnimatedIcon';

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
    <div className="ep-card p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3 mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <IconOrb icon={CalendarClock} tone="violet" size="md" animation="float" />
          <div>
            <h5 className="font-black text-slate-900 text-base tracking-tight mb-0.5">
              {language === 'bg' ? 'Дневен график и таймлайн на събитието' : 'Event Day Schedule & Timeline'}
            </h5>
            <p className="text-slate-500 text-xs leading-relaxed">
              {language === 'bg'
                ? 'Координирайте часовете и етапите между вас, локацията и всички изпълнители.'
                : 'Coordinate seamless timing between you, your venue, and your vendors.'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-cyan-50 text-cyan-700 border border-cyan-200 shrink-0 self-start">
          <Clock className="w-3.5 h-3.5" />
          {language === 'bg' ? `${timeline.length} планирани` : `${timeline.length} Scheduled`}
        </span>
      </div>

      {/* Timeline Steps */}
      {timeline.length > 0 ? (
        <div className="relative pl-6 mb-6 space-y-3 border-l-2 border-cyan-200/70 ml-3">
          {timeline.map((item) => (
            <div key={item.id} className="relative">
              <div className="absolute w-3 h-3 rounded-full bg-gradient-to-br from-cyan-500 to-teal-400 -left-[31px] top-4 ring-4 ring-white shadow-[0_0_0_2px_rgba(13,141,184,0.35)]" />
              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80 flex items-start justify-between gap-3 hover:border-cyan-200 hover:bg-white hover:shadow-sm transition-all">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-extrabold bg-slate-900 text-white font-mono">
                      <Clock className="w-2.5 h-2.5" />
                      {item.time}
                    </span>
                    <h6 className="font-bold text-slate-900 text-sm">{item.title}</h6>
                  </div>
                  {item.description && (
                    <p className="text-slate-500 text-xs leading-relaxed">{item.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                  onClick={() => handleDeleteItem(item.id)}
                  title={language === 'bg' ? 'Премахни етап' : 'Remove milestone'}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 mb-6 rounded-2xl bg-slate-50 border border-dashed border-slate-200">
          <IconOrb icon={CalendarClock} tone="slate" size="lg" animation="float" className="mx-auto mb-3 opacity-70" />
          <p className="text-slate-400 text-sm font-medium">
            {language === 'bg' ? 'Все още нямате добавени етапи' : 'No milestones added yet'}
          </p>
        </div>
      )}

      {/* Add New Timeline Milestone */}
      <form onSubmit={handleAddItem} className="pt-4 border-t border-slate-100">
        <h6 className="font-extrabold text-slate-800 text-sm mb-3">
          {language === 'bg' ? 'Добави етап към графика' : 'Add Event Milestone'}
        </h6>
        <div className="grid grid-cols-1 sm:grid-cols-[90px_1fr_1fr_auto] gap-2.5 items-end">
          <div>
            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
              {language === 'bg' ? 'Час' : 'Time'}
            </label>
            <input
              type="time"
              className="ep-input !text-xs"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
              {language === 'bg' ? 'Заглавие' : 'Title'}
            </label>
            <input
              type="text"
              className="ep-input !text-xs"
              placeholder={language === 'bg' ? 'напр. Речи, Торта' : 'e.g. Speeches, Cake'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-1.5">
              {language === 'bg' ? 'Бележки' : 'Notes'}
            </label>
            <input
              type="text"
              className="ep-input !text-xs"
              placeholder={language === 'bg' ? 'Инструкции за изпълнителите' : 'Instructions for vendors'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="btn-primary-modern inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {language === 'bg' ? 'Добави' : 'Add'}
          </button>
        </div>
      </form>
    </div>
  );
};
