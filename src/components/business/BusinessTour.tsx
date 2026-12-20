import {useLayoutEffect, useRef, useState, type RefObject} from 'react';
import {createPortal} from 'react-dom';
import {ArrowLeft, ArrowRight, Check, X} from 'lucide-react';
import {useTranslation} from '../../i18n/LanguageContext';

const steps = [
  ['dashboard', 'Добре дошли в Eventor!', 'Welcome to Eventor!',
    'В „Начало“ виждате новите събития за вас, изпратените оферти и следващите резервации.',
    'Overview shows matching events, offers you’ve sent and your next bookings.'],
  ['settings', 'Проверете категорията си', 'Check your category',
    'В „Настройки“ изберете основната си услуга и заявете верификация. Тя е необходима за резервации през Eventor.',
    'Choose your main service in Settings and apply for verification so customers can book you through Eventor.'],
  ['packages', 'Представете услугите си', 'Show what you offer',
    'В „Пакети“ добавете цена, часове и включени услуги. Покажете примери в „Портфолио“.',
    'List prices, hours and included services in Packages. Add examples of your work in Portfolio.'],
  ['calendar', 'Отбележете заетите дати', 'Set your availability',
    'В „Календар“ натиснете свободна дата, за да я блокирате. Натиснете я отново, за да я освободите.',
    'In Calendar, select an open day to block it for time off or outside work. Select it again to reopen it.'],
  ['leads', 'Намерете клиенти', 'Find customers',
    'В „Събития“ виждате предложения за вашата категория и директни запитвания. Изберете „Всички събития“ за още възможности.',
    'Events shows matches for your category and direct inquiries. Choose All events to explore more opportunities.'],
  ['leads', 'Изпратете първата си оферта', 'Send your first offer',
    'Изберете събитие → „Направи оферта“. Въведете пълната цена, услугите и срока на валидност. Изпращането не запазва датата.',
    'Choose an event → Make offer. Enter the full price, services and expiry date. Sending an offer leaves the date open.'],
  ['offers', 'Следете отговора', 'Track the response',
    'В „Оферти“ проверете дали клиентът е приел предложението. Уточнете подробностите в „Съобщения“.',
    'Open Offers to check whether the customer accepted. Agree on the details in Messages.'],
  ['bookings', 'Управлявайте резервациите', 'Manage your bookings',
    'В „Резервации“ проверете датата и капарото. След изпълнение отбележете услугата като завършена. Повторете обиколката от менюто по всяко време.',
    'Check the date and deposit in Bookings. Mark the service complete after delivery. You can replay this tour from the menu anytime.'],
] as const;

export function BusinessTour({sidebar,onDismiss}:{
  sidebar:RefObject<HTMLElement|null>;onDismiss:()=>void;
}){
  const {isBg:bg}=useTranslation();
  const [index,setIndex]=useState(0);
  const [target,titleBg,titleEn,bodyBg,bodyEn]=steps[index];
  const last=index===steps.length-1;
  const dialog=useRef<HTMLDialogElement>(null);
  const spotlight=useRef<HTMLDivElement>(null);
  const card=useRef<HTMLDivElement>(null);

  useLayoutEffect(()=>{
    const modal=dialog.current!;
    const menu=sidebar.current!;
    const scroll=menu.scrollTop;
    const overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    modal.showModal();
    return ()=>{
      modal.close();
      menu.scrollTop=scroll;
      document.body.style.overflow=overflow;
    };
  },[sidebar]);

  useLayoutEffect(()=>{
    const menu=sidebar.current!;
    const item=menu.querySelector<HTMLElement>(`[data-tour="${target}"]`)!;
    const panel=card.current!;
    const position=()=>{
      const {clientWidth:w,clientHeight:h}=dialog.current!;
      const sideBySide=w>=660;
      const height=panel.offsetHeight;
      // Scroll only the panel navigation, keeping the underlying page in place.
      const row=item.getBoundingClientRect();
      const anchor=sideBySide?h/2:Math.max(14,(h-height-68)/2);
      menu.scrollTop+=row.top-anchor;
      const rect=item.getBoundingClientRect();
      Object.assign(spotlight.current!.style,{
        left:`${rect.left-3}px`,top:`${rect.top-3}px`,width:`${rect.width+6}px`,height:`${rect.height+6}px`,
      });
      const top=sideBySide?rect.top+rect.height/2-height/2:
        rect.bottom+height+28<=h?rect.bottom+16:rect.top-height-16;
      panel.style.top=`${Math.max(12,Math.min(top,h-height-12))}px`;
      panel.style.left=`${sideBySide?rect.right+28:(w-panel.offsetWidth)/2}px`;
    };
    panel.scrollTop=0;
    position();
    const observer=new ResizeObserver(position);
    observer.observe(dialog.current!);
    observer.observe(panel);
    return ()=>observer.disconnect();
  },[index,sidebar,target]);

  return createPortal(
    <dialog ref={dialog} aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text"
      onCancel={e=>{e.preventDefault();onDismiss()}}
      className="fixed inset-0 m-0 h-dvh w-full max-w-none max-h-none overflow-hidden p-0 border-0 bg-transparent backdrop:bg-transparent">
      <div ref={spotlight} aria-hidden="true" className="absolute rounded-2xl border-2 border-teal-300 shadow-[0_0_0_200vmax_rgba(2,12,24,0.72)]"/>
      <div ref={card} className="absolute w-[min(390px,calc(100%-24px))] max-h-[calc(100dvh-92px)] overflow-y-auto rounded-3xl bg-white text-slate-900 p-5 sm:p-6 shadow-2xl">
        <div className="flex gap-3 items-center justify-between mb-3">
          <span className="text-sm font-bold text-teal-800">{bg?'Стъпка':'Step'} {index+1} / {steps.length}</span>
          <button type="button" onClick={onDismiss} aria-label={bg?'Затвори':'Close'} className="cursor-pointer rounded-full p-2 hover:bg-slate-100"><X size={18}/></button>
        </div>
        <div className="flex gap-1 mb-5" aria-hidden="true">
          {steps.map((_,i)=><span key={i} className={`h-1 flex-1 rounded-full ${i<=index?'bg-teal-600':'bg-slate-200'}`}/>)}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h2 id="tour-title" className="text-xl font-bold tracking-tight">{bg?titleBg:titleEn}</h2>
          <p id="tour-text" className="mt-2 text-sm leading-relaxed text-slate-600">{bg?bodyBg:bodyEn}</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2 items-center text-sm font-semibold">
          {!last&&<button type="button" className="cursor-pointer text-slate-600 hover:underline py-2" onClick={onDismiss}>{bg?'Пропусни':'Skip tour'}</button>}
          <div className="ml-auto flex gap-2">
            {index>0&&<button type="button" aria-label={bg?'Назад':'Back'} className="cursor-pointer rounded-xl p-3 bg-slate-100" onClick={()=>setIndex(index-1)}><ArrowLeft size={17}/></button>}
            <button type="button" autoFocus className="vp-action cursor-pointer" onClick={()=>last?onDismiss():setIndex(index+1)}>
              {last?(bg?'Готово':'Finish'):(bg?'Напред':'Next')}{last?<Check size={16}/>:<ArrowRight size={16}/>}
            </button>
          </div>
        </div>
      </div>
    </dialog>,document.body
  );
}
