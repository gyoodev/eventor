import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  Paperclip,
  Search,
  MessageSquare,
  Clock,
  CheckCheck,
  Check,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { Conversation, ChatMessage, User } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const MessagesPage: React.FC = () => {
  const { language } = useTranslation();
  const [currentUser, setCurrentUser] = useState<User | null>(storage.getCurrentUser());
  const activeUser: User = currentUser || {
    id: 'user-guest',
    name: language === 'bg' ? 'Организатор' : 'Event Host',
    email: 'host@eventor.com',
    role: 'CUSTOMER',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    city: 'Sofia',
  };
  const [conversations, setConversations] = useState<Conversation[]>(storage.getConversations());
  const [activeConvId, setActiveConvId] = useState<string>(conversations[0]?.id || '');
  const [textInput, setTextInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  useEffect(() => {
    return storage.subscribe(() => {
      setCurrentUser(storage.getCurrentUser());
      setConversations(storage.getConversations());
    });
  }, []);

  const activeConv = conversations.find((c) => c.id === activeConvId) || conversations[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages, isTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim() || !activeConv) return;

    const sentText = textInput.trim();
    setTextInput('');
    storage.sendMessage(activeConv.id, sentText, activeUser);

    // Simulated interlocutor typing response
    setTimeout(() => {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const replyText =
          activeUser.role === 'CUSTOMER'
            ? (language === 'bg'
                ? 'Благодарим ви! Актуализирахме детайлите по графика и уведомихме екипа на терен.'
                : 'Thank you! We have updated the event schedule accordingly and notified our team.')
            : (language === 'bg'
                ? 'Благодарим за информацията! Преглеждаме бележките сега.'
                : 'Thank you for the update! We are reviewing the notes now.');

        const otherSender = {
          id: activeUser.role === 'CUSTOMER' ? 'user-business' : 'user-customer',
          name: activeUser.role === 'CUSTOMER' ? activeConv.businessName : activeConv.customerName,
          avatar: activeUser.role === 'CUSTOMER' ? activeConv.businessLogo : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
          role: activeUser.role === 'CUSTOMER' ? ('BUSINESS_OWNER' as const) : ('CUSTOMER' as const),
          email: 'support@eventor.bg',
        };

        storage.sendMessage(activeConv.id, replyText, otherSender);
      }, 1400);
    }, 800);
  };

  const handleSimulateAttachment = () => {
    if (!activeConv) return;
    storage.sendMessage(
      activeConv.id,
      language === 'bg' ? '📎 Прикачен документ: Event_Timeline_Schedule_Vitosha.pdf' : '📎 Attached document: Event_Timeline_Schedule_Vitosha.pdf',
      activeUser
    );
    showToast(
      language === 'bg' ? 'Прикаченият файл е изпратен успешно' : 'Attachment uploaded and sent',
      'success'
    );
  };

  const filteredConversations = conversations.filter((c) => {
    const name = activeUser.role === 'CUSTOMER' ? c.businessName : c.customerName;
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-[85vh] bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold mb-2">
              <MessageSquare className="w-3.5 h-3.5 text-cyan-600" />
              <span>{language === 'bg' ? 'Директна Комуникация' : 'Direct Messages'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {language === 'bg' ? 'Чат с Изпълнители и Клиенти' : 'Event Messaging Hub'}
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              {language === 'bg'
                ? 'Координирайте детайлите за събитието, графиците и документите на едно място.'
                : 'Coordinate timing, custom requirements, and contracts in real time.'}
            </p>
          </div>
        </div>

        {/* Messaging Layout Container */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[700px]">
          {/* Left Conversations Sidebar (4 cols) */}
          <div className="md:col-span-5 lg:col-span-4 border-r border-slate-200 flex flex-col h-full bg-slate-50/50">
            {/* Search Bar */}
            <div className="p-4 border-b border-slate-200/80 bg-white">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={language === 'bg' ? 'Търсене в разговорите...' : 'Search messages...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>

            {/* Conversation List */}
            <div className="overflow-y-auto flex-1 divide-y divide-slate-100">
              {filteredConversations.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  {language === 'bg' ? 'Няма намерени разговори' : 'No conversations found'}
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const isActive = conv.id === activeConvId;
                  const displayName = activeUser.role === 'CUSTOMER' ? conv.businessName : conv.customerName;
                  const displayAvatar = activeUser.role === 'CUSTOMER' ? conv.businessLogo : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80';

                  return (
                    <div
                      key={conv.id}
                      onClick={() => setActiveConvId(conv.id)}
                      className={`p-4 transition cursor-pointer flex items-center gap-3 ${
                        isActive
                          ? 'bg-cyan-50/80 border-l-4 border-l-cyan-600'
                          : 'hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img
                          src={displayAvatar}
                          alt=""
                          className="w-11 h-11 rounded-2xl object-cover ring-2 ring-white shadow-xs"
                        />
                        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="font-extrabold text-xs text-slate-900 truncate">{displayName}</span>
                          <span className="text-[10px] text-slate-400 font-semibold">{conv.lastTimestamp}</span>
                        </div>
                        <p className="text-xs text-slate-500 truncate font-medium">{conv.lastMessage}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Chat View (8 cols) */}
          <div className="md:col-span-7 lg:col-span-8 flex flex-col h-full bg-white">
            {activeConv ? (
              <>
                {/* Chat Top Bar */}
                <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-white">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeUser.role === 'CUSTOMER' ? activeConv.businessLogo : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'}
                      alt=""
                      className="w-10 h-10 rounded-2xl object-cover shadow-xs"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm text-slate-900">
                          {activeUser.role === 'CUSTOMER' ? activeConv.businessName : activeConv.customerName}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          ● {language === 'bg' ? 'На линия' : 'Online'}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {activeConv.categoryName} · {activeConv.eventTitle} ({activeConv.eventDate})
                      </span>
                    </div>
                  </div>

                  <Link
                    to="/bookings"
                    className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
                  >
                    <span>{language === 'bg' ? 'Резервация' : 'Booking Details'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                  {activeConv.messages.map((msg) => {
                    const isMe = msg.senderId === activeUser.id;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold mb-1 px-1">
                          <span>{msg.senderName.split(' ')[0]}</span>
                          <span>·</span>
                          <span>{msg.timestamp}</span>
                        </div>
                        <div
                          className={`max-w-md rounded-2xl px-4 py-2.5 text-xs font-medium leading-relaxed shadow-xs ${
                            isMe
                              ? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white rounded-br-xs'
                              : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs'
                          }`}
                        >
                          {msg.content}
                        </div>
                      </div>
                    );
                  })}

                  {/* Typing Indicator */}
                  {isTyping && (
                    <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-white border border-slate-200 text-slate-500 text-xs font-semibold w-fit animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" />
                      <span>
                        {activeUser.role === 'CUSTOMER' ? activeConv.businessName : activeConv.customerName}{' '}
                        {language === 'bg' ? 'пише...' : 'is typing...'}
                      </span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input Footer */}
                <form
                  onSubmit={handleSendMessage}
                  className="p-4 border-t border-slate-200 bg-white flex items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={handleSimulateAttachment}
                    className="p-2.5 rounded-xl text-slate-400 hover:text-cyan-600 hover:bg-slate-100 transition cursor-pointer"
                    title={language === 'bg' ? 'Прикачи файл' : 'Attach file'}
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  <input
                    type="text"
                    placeholder={language === 'bg' ? 'Напишете съобщение...' : 'Type a message...'}
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />

                  <button
                    type="submit"
                    disabled={!textInput.trim()}
                    className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 text-white hover:from-cyan-500 hover:to-teal-400 transition shadow-md shadow-cyan-600/20 disabled:opacity-40 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-sm">
                {language === 'bg' ? 'Изберете разговор' : 'Select a conversation'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
