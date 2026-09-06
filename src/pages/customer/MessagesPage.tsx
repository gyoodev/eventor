import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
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
                : 'Thank you! We have updated the event schedule accordingly and sent the details to our team.')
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

  return (
    <div className="py-4 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="mb-3">
          <h1 className="fw-extrabold text-dark fs-3 mb-1">
            {language === 'bg' ? 'Директни Съобщения за Събития' : 'Direct Event Messages'}
          </h1>
          <p className="text-muted small mb-0">
            {language === 'bg'
              ? 'Комуникирайте с изпълнители и координирайте детайлите по графика.'
              : 'Communicate with vendors and coordinate schedule details.'}
          </p>
        </div>

        <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden" style={{ height: '680px' }}>
          <div className="row g-0 h-100">
            {/* Left Conversations Sidebar */}
            <div className="col-lg-4 col-md-5 border-end h-100 d-flex flex-column">
              <div className="p-3 border-bottom bg-light">
                <input
                  type="text"
                  className="form-control form-control-sm rounded-pill"
                  placeholder={language === 'bg' ? 'Търсене в разговорите...' : 'Search conversations...'}
                />
              </div>

              <div className="overflow-y-auto flex-grow-1">
                {conversations.map((conv) => {
                  const isActive = conv.id === activeConvId;
                  const displayName = activeUser.role === 'CUSTOMER' ? conv.businessName : conv.customerName;
                  const displayAvatar = activeUser.role === 'CUSTOMER' ? conv.businessLogo : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80';

                  return (
                    <div
                      key={conv.id}
                      className={`p-3 border-bottom cursor-pointer transition-all ${
                        isActive ? 'bg-purple-light border-primary' : 'hover-bg-light'
                      }`}
                      style={{ cursor: 'pointer', backgroundColor: isActive ? '#F5F3FF' : undefined }}
                      onClick={() => setActiveConvId(conv.id)}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <div className="position-relative">
                          <img
                            src={displayAvatar}
                            alt=""
                            className="rounded-circle object-fit-cover shadow-xs"
                            style={{ width: 44, height: 44 }}
                          />
                          <span
                            className="position-absolute bottom-0 end-0 rounded-circle bg-success border border-2 border-white"
                            style={{ width: 12, height: 12 }}
                          ></span>
                        </div>
                        <div className="flex-grow-1 overflow-hidden">
                          <div className="d-flex justify-content-between align-items-center mb-0.5">
                            <span className="fw-bold text-dark small text-truncate">{displayName}</span>
                            <span className="text-muted small" style={{ fontSize: '0.7rem' }}>{conv.lastTimestamp}</span>
                          </div>
                          <span className="text-muted small text-truncate d-block" style={{ fontSize: '0.8rem' }}>
                            {conv.lastMessage}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Chat Pane */}
            <div className="col-lg-8 col-md-7 h-100 d-flex flex-column">
              {activeConv ? (
                <>
                  {/* Conversation Header */}
                  <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={activeUser.role === 'CUSTOMER' ? activeConv.businessLogo : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'}
                        alt=""
                        className="rounded-circle object-fit-cover"
                        style={{ width: 42, height: 42 }}
                      />
                      <div>
                        <div className="d-flex align-items-center gap-2">
                          <h6 className="fw-bold text-dark mb-0">
                            {activeUser.role === 'CUSTOMER' ? activeConv.businessName : activeConv.customerName}
                          </h6>
                          <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2 py-0.5" style={{ fontSize: '0.65rem' }}>
                            ● {language === 'bg' ? 'На линия' : 'Online'}
                          </span>
                        </div>
                        <span className="text-muted small" style={{ fontSize: '0.75rem' }}>
                          {activeConv.categoryName} · {activeConv.eventTitle} ({activeConv.eventDate})
                        </span>
                      </div>
                    </div>

                    <div className="d-flex gap-2">
                      <Link to="/bookings" className="btn btn-outline-secondary btn-sm rounded-pill px-3 small">
                        {language === 'bg' ? 'Преглед на резервацията' : 'View Booking'}
                      </Link>
                    </div>
                  </div>

                  {/* Messages Feed */}
                  <div className="chat-messages p-4 flex-grow-1 overflow-y-auto">
                    {activeConv.messages.map((msg) => {
                      const isMe = msg.senderId === activeUser.id;
                      return (
                        <div
                          key={msg.id}
                          className={`d-flex flex-column ${isMe ? 'align-items-end' : 'align-items-start'}`}
                        >
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <span className="text-muted small" style={{ fontSize: '0.75rem' }}>
                              {msg.senderName.split(' ')[0]} · {msg.timestamp}
                            </span>
                          </div>
                          <div className={`chat-bubble ${isMe ? 'chat-outgoing' : 'chat-incoming'} shadow-xs`}>
                            {msg.content}
                          </div>
                        </div>
                      );
                    })}

                    {isTyping && (
                      <div className="d-flex align-items-center gap-2 text-muted small p-2 bg-light rounded-pill align-self-start">
                        <span className="spinner-grow spinner-grow-sm text-primary" role="status"></span>
                        <span>
                          {activeUser.role === 'CUSTOMER' ? activeConv.businessName : activeConv.customerName}{' '}
                          {language === 'bg' ? 'пише...' : 'is typing...'}
                        </span>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Form */}
                  <form onSubmit={handleSendMessage} className="p-3 border-top bg-light d-flex align-items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-light rounded-circle text-muted p-2"
                      onClick={handleSimulateAttachment}
                      title={language === 'bg' ? 'Прикачи файл / документ' : 'Attach File / Document'}
                    >
                      <i className="bi bi-paperclip fs-5"></i>
                    </button>

                    <input
                      type="text"
                      className="form-control rounded-pill px-3 py-2 border-light-subtle shadow-none"
                      placeholder={language === 'bg' ? 'Напишете съобщение...' : 'Type a message...'}
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                    />

                    <button
                      type="submit"
                      className="btn btn-primary rounded-circle d-flex align-items-center justify-content-center p-2"
                      style={{ width: 42, height: 42 }}
                    >
                      <i className="bi bi-send-fill text-white"></i>
                    </button>
                  </form>
                </>
              ) : (
                <div className="d-flex align-items-center justify-content-center h-100 text-muted">
                  {language === 'bg' ? 'Изберете разговор, за да започнете чат' : 'Select a conversation to start messaging'}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
