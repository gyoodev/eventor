import React, { useState } from 'react';
import { CustomerEvent, EventTimelineItem } from '../../types';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { Clock, Plus, Trash2, CalendarClock } from 'lucide-react';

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
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
      {/* Header */}
      <div className="flex justify-between items-start mb-6 pb-4 border-b border-slate-100">
        <div>
          <h5 className="font-black text-slate-900 text-lg tracking-tight mb-0.5">
            {language === 'bg' ? 'Дневен график и таймлайн на събитието' : 'Event Day Schedule & Timeline'}
          </h5>
          <p className="text-slate-500 text-xs leading-relaxed">
            {language === 'bg'
              ? 'Координирайте часовете и етапите между вас, локацията и всички изпълнители.'
              : 'Coordinate seamless timing between you, your venue, and your vendors.'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200 shrink-0">
          <CalendarClock className="w-3.5 h-3.5" />
          {language === 'bg' ? `${timeline.length} планирани` : `${timeline.length} Scheduled`}
        </span>
      </div>

      {/* Timeline Steps */}
      {timeline.length > 0 ? (
        <div className="relative pl-6 mb-6 space-y-3 border-l-2 border-cyan-200/60 ml-3">
          {timeline.map((item) => (
            <div key={item.id} className="relative">
              {/* Dot */}
              <div
                className="absolute rounded-full bg-cyan-500"
                style={{ width: 12, height: 12, left: -31, top: 10, border: '3px solid white', boxShadow: '0 0 0 2px #0D8DB8' }}
              />
              <div className="p-3.5 bg-slate-50/70 rounded-2xl border border-slate-200/70 flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-extrabold bg-slate-800 text-white">
                      <Clock className="w-2.5 h-2.5" />
                      {item.time}
                    </span>
                    <h6 className="font-bold text-slate-900 text-sm mb-0">{item.title}</h6>
                  </div>
                  {item.description && <p className="text-slate-500 text-xs mb-0 leading-relaxed">{item.description}</p>}
                </div>
                <button
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition cursor-pointer shrink-0"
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
        <div className="text-center py-8 mb-6">
          <CalendarClock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-slate-400 text-sm">{language === 'bg' ? 'Все още нямате добавени етапи' : 'No milestones added yet'}</p>
        </div>
      )}

      {/* Add New Timeline Milestone */}
      <form onSubmit={handleAddItem} className="pt-4 border-t border-slate-100">
        <h6 className="font-bold text-slate-800 text-sm mb-3">
          {language === 'bg' ? 'Добави етап към графика' : 'Add Event Milestone'}
        </h6>
        <div className="grid grid-cols-1 sm:grid-cols-[80px_1fr_1fr_auto] gap-2 items-end">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              {language === 'bg' ? 'Час' : 'Time'}
            </label>
            <input
              type="time"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              {language === 'bg' ? 'Заглавие' : 'Title'}
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition"
              placeholder={language === 'bg' ? 'напр. Речи, Торта' : 'e.g. Speeches, Cake'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              {language === 'bg' ? 'Бележки' : 'Notes'}
            </label>
            <input
              type="text"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 transition"
              placeholder={language === 'bg' ? 'Инструкции за изпълнителите' : 'Instructions for vendors'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 transition shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {language === 'bg' ? 'Добави' : 'Add'}
          </button>
        </div>
      </form>
    </div>
  );
};
