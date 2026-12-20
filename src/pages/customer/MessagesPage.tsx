import React, { useState, useEffect, useRef } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Send,
  Paperclip,
  Search,
  MessageSquare,
  ChevronRight,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { Conversation, User } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { BusinessLayout } from '../../components/business/BusinessLayout';

const BUSINESS_ROLES: User['role'][] = [
  'BUSINESS',
  'BUSINESS_OWNER',
  'BUSINESS_MANAGER',
  'BUSINESS_STAFF',
];

const MessagesInbox: React.FC<{ businessMode?: boolean }> = ({ businessMode = false }) => {
  const { language, isBg } = useTranslation();
  const [currentUser, setCurrentUser] = useState<User | null>(storage.getCurrentUser());
  const [activeBusiness, setActiveBusiness] = useState(() =>
    businessMode ? storage.getActiveBusiness() : null
  );
  const [conversations, setConversations] = useState<Conversation[]>(storage.getConversations());
  const [activeConvId, setActiveConvId] = useState<string>('');
  const [textInput, setTextInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();

  const activeUser: User = currentUser || {
    id: 'user-guest',
    name: language === 'bg' ? 'Организатор' : 'Event Host',
    email: 'host@eventor.com',
    role: 'CUSTOMER',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    city: 'Sofia',
  };
  const isCustomer = !businessMode && activeUser.role === 'CUSTOMER';

  useEffect(() => {
    return storage.subscribe(() => {
      setCurrentUser(storage.getCurrentUser());
      setConversations(storage.getConversations());
      if (businessMode) setActiveBusiness(storage.getActiveBusiness());
    });
  }, [businessMode]);

  const scopedConversations = businessMode
    ? conversations.filter(
        (c) =>
          !!activeBusiness &&
          (c.businessId === activeBusiness.id ||
            (activeBusiness.organizationId && c.businessId === activeBusiness.organizationId))
      )
    : conversations;

  const activeConv =
    scopedConversations.find((c) => c.id === activeConvId) || scopedConversations[0];

  const customerAvatar = (conv: Conversation) =>
    conv.messages.find((m) => m.senderId === conv.customerId)?.senderAvatar ||
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80';

  const counterpart = (conv: Conversation) =>
    isCustomer
      ? { name: conv.businessName, avatar: conv.businessLogo }
      : { name: conv.customerName, avatar: customerAvatar(conv) };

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
          avatar: activeUser.role === 'CUSTOMER' ? activeConv.businessLogo : customerAvatar(activeConv),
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

  const filteredConversations = scopedConversations.filter((c) => {
    const name = counterpart(c).name;
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const panel = (
    <div
      className={
        businessMode
          ? 'bg-white rounded-[18px] border border-[#dfe8e8] overflow-hidden grid grid-cols-1 md:grid-cols-12 md:h-[calc(100dvh-220px)] md:min-h-[520px] md:max-h-[720px]'
          : 'bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 md:h-[700px]'
      }
    >
      {/* Left Conversations Sidebar */}
      <div className="md:col-span-5 lg:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col max-h-[280px] md:max-h-none md:h-full bg-slate-50/50">
        {/* Search Bar */}
        <div className="p-4 border-b border-slate-200/80 bg-white shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder={isBg ? 'Търсене в разговорите...' : 'Search messages...'}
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
              {searchQuery
                ? (isBg ? 'Няма намерени разговори' : 'No conversations found')
                : (isBg ? 'Все още няма разговори' : 'No conversations yet')}
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isActive = conv.id === activeConv?.id;
              const { name: displayName, avatar: displayAvatar } = counterpart(conv);

              return (
                <button
                  type="button"
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`w-full text-left p-4 transition cursor-pointer flex items-center gap-3 ${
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
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Chat View */}
      <div className="md:col-span-7 lg:col-span-8 flex flex-col min-h-[420px] md:min-h-0 md:h-full bg-white">
        {activeConv ? (
          <>
            {/* Chat Top Bar */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-white shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={counterpart(activeConv).avatar}
                  alt=""
                  className="w-10 h-10 rounded-2xl object-cover shadow-xs shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-sm text-slate-900 truncate">
                      {counterpart(activeConv).name}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
                      ● {isBg ? 'На линия' : 'Online'}
                    </span>
                  </div>
                  <span className="block truncate text-[11px] text-slate-400 font-medium">
                    {activeConv.categoryName} · {activeConv.eventTitle} ({activeConv.eventDate})
                  </span>
                </div>
              </div>

              <Link
                to={businessMode ? '/business/bookings' : '/bookings'}
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition shrink-0"
              >
                <span>
                  {businessMode
                    ? (isBg ? 'Резервации' : 'Bookings')
                    : (isBg ? 'Резервация' : 'Booking Details')}
                </span>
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
                          ? businessMode
                            ? 'bg-teal-700 text-white rounded-br-xs'
                            : 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white rounded-br-xs'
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
                    {counterpart(activeConv).name}{' '}
                    {isBg ? 'пише...' : 'is typing...'}
                  </span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input Footer */}
            <form
              onSubmit={handleSendMessage}
              className="p-4 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0"
            >
              <button
                type="button"
                onClick={handleSimulateAttachment}
                className="p-2.5 rounded-xl text-slate-400 hover:text-cyan-600 hover:bg-slate-100 transition cursor-pointer"
                title={isBg ? 'Прикачи файл' : 'Attach file'}
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                type="text"
                placeholder={isBg ? 'Напишете съобщение...' : 'Type a message...'}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                className="flex-1 min-w-0 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />

              <button
                type="submit"
                disabled={!textInput.trim()}
                className={`p-2.5 rounded-xl text-white transition disabled:opacity-40 cursor-pointer ${
                  businessMode
                    ? 'bg-teal-700 hover:bg-teal-800'
                    : 'bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 shadow-md shadow-cyan-600/20'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 p-6 text-center text-slate-400 text-sm">
            <MessageSquare className="w-8 h-8 opacity-40" />
            <span>{isBg ? 'Няма избран разговор' : 'No conversation selected'}</span>
          </div>
        )}
      </div>
    </div>
  );

  if (businessMode) {
    return (
      <BusinessLayout>
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {isBg
              ? 'Координирайте графиците, изискванията и детайлите по резервациите с клиентите на едно място.'
              : 'Coordinate schedules, requirements and booking details with your customers in one place.'}
          </p>
          {panel}
        </div>
      </BusinessLayout>
    );
  }

  return (
    <div className="min-h-[85vh] bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="ep-panel-heading flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold mb-2">
              <MessageSquare className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isBg ? 'Директна Комуникация' : 'Direct Messages'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {isBg ? 'Чат с Изпълнители и Клиенти' : 'Event Messaging Hub'}
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              {isBg
                ? 'Координирайте детайлите за събитието, графиците и документите на едно място.'
                : 'Coordinate timing, custom requirements, and contracts in real time.'}
            </p>
          </div>
        </div>

        {panel}
      </div>
    </div>
  );
};

/**
 * Customer-facing inbox. Business accounts are routed into the protected
 * business panel so every business workspace stays under /business/*.
 */
export const MessagesPage: React.FC = () => {
  const user = storage.getCurrentUser();
  if (user && BUSINESS_ROLES.includes(user.role)) {
    return <Navigate to="/business/messages" replace />;
  }
  return <MessagesInbox />;
};

export const BusinessMessagesPage: React.FC = () => <MessagesInbox businessMode />;
