import { useState, useEffect } from 'react';
import { collection,onSnapshot,query,where } from 'firebase/firestore';
import { getFunctions,httpsCallable } from 'firebase/functions';
import { app,db } from '../../services/firebase';
import { useTranslation } from '../../i18n/LanguageContext';
import type { Booking } from '../../types';

type Case = {
  bookingId:string;businessName:string;eventTitle:string;eventDate:string;status:'REQUESTED'|'APPROVED'|'DECLINED';
  amount:number;percent:number;reason:string;decision?:string;createdAt:string;decidedAt?:string;captureId?:string;vendor?:boolean;
};
export function useCases(uid?:string){
  const [items,setItems]=useState<Case[]>([]);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    const ref=collection(db,'cancellations');
    return onSnapshot(uid?query(ref,where('customerId','==',uid)):ref,snap=>{
      setItems(snap.docs.map(d=>d.data() as Case).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
    },()=>setFailed(true));
  },[uid]);
  return {items,failed};
}

function Action({id,admin=false}:{id:string;admin?:boolean}){
  const {isBg:bg}=useTranslation();
  const [note,setNote]=useState('');
  const [state,setState]=useState('');
  async function submit(action:string){
    setState('saving');
    try{
      await httpsCallable(getFunctions(app,'europe-west1'),'cancellation')({bookingId:id,action,note});
      setState('sent');
    }catch{setState('error')}
  }
  const disabled=!note.trim()||state==='saving'||state==='sent';
  return <div className="mt-3 space-y-3">
    <textarea className="ep-input" maxLength={600} value={note} onChange={e=>setNote(e.target.value)}
      placeholder={admin?(bg?'Решение и следващи стъпки':'Decision and next steps'):(bg?'Причина за анулацията':'Reason for cancellation')}/>
    <div className="flex gap-3 flex-wrap items-center">
      <button disabled={disabled} onClick={()=>submit(admin?'APPROVED':'REQUEST')} className="px-4 py-2 bg-slate-900 text-white rounded-xl disabled:opacity-50">
        {admin?(bg?'Одобри анулацията':'Approve cancellation'):(bg?'Изпрати заявка':'Request cancellation')}
      </button>
      {admin&&<button disabled={disabled} className="text-rose-700 disabled:opacity-50" onClick={()=>submit('DECLINED')}>{bg?'Откажи':'Decline'}</button>}
      <span role="status">{state==='error'?(bg?'Заявката не е приета. Проверете статуса и връзката.':'Request unsuccessful. Check status and connection.'):state==='saving'?'…':''}</span>
      {state==='sent'&&<span>{bg?'Изпратено':'Submitted'}</span>}
    </div>
  </div>
}

function History({item}:{item:Case}){
  const {isBg:bg}=useTranslation();
  const labels={APPROVED:bg?'Одобрена':'Approved',DECLINED:bg?'Отказана':'Declined',REQUESTED:bg?'За преглед':'Requested'};
  return <div className="space-y-2 break-words">
    <strong>{labels[item.status]} · {bg?'Прогноза':'Estimate'} €{item.amount.toFixed(2)}</strong>
    {item.vendor&&<p>{bg?'Заявена от изпълнителя':'Requested by provider'}</p>}
    <p>{new Date(item.createdAt).toLocaleDateString()} · {item.reason}</p>
    {item.decidedAt&&<p>{new Date(item.decidedAt).toLocaleDateString()} · {item.decision}</p>}
    {item.amount>0 && <p className="text-slate-500">{bg?'Одобрението отменя резервацията. Възстановяването се обработва отделно и се вижда в плащанията.':'Approval cancels the booking. Refunds are processed separately and tracked under payments.'}</p>}
  </div>
}

export function VendorCancellation({id}:{id:string}){
  const {isBg:bg}=useTranslation();
  return <details className="p-3 text-xs">
    <summary className="text-rose-700 cursor-pointer">{bg?'Заяви анулация':'Request cancellation'}</summary>
    <p className="mt-2">{bg?'При одобрение дължите пълно връщане на платеното капаро.':'Approval requires a full deposit refund.'}</p>
    <Action id={id}/>
  </details>;
}

export function CancellationPanel({booking:b,cases}:{booking:Booking;cases:ReturnType<typeof useCases>}){
  const {isBg:bg}=useTranslation();
  const {items,failed}=cases;
  const item=items.find(c=>c.bookingId===b.id);
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Sofia'}).format(new Date());
  const days=(Date.parse(b.eventDate)-Date.parse(today))/86400000;
  const percent=days>30?100:days>=14?50:0;
  const amount=b.depositStatus==='PAID'?Math.round(b.depositAmount*percent)/100:0;
  if (!item && (!['CONFIRMED','PENDING'].includes(b.status)||!(days>=0)||b.depositStatus?.endsWith('REFUNDED'))) return null;
  return <details className="rounded-2xl bg-slate-50 p-4 text-sm">
    <summary className="font-bold cursor-pointer">{item?(bg?'Статус на анулацията':'Cancellation status'):(bg?'Анулация и възстановяване':'Cancel & refund')}</summary>
    <div className="mt-3">{failed?(bg?'Грешка при зареждане':'Unable to load'):item?<History item={item}/>:<>
      <p>{bg?'Очаквано възстановяване на капаро':'Estimated deposit refund'}: <strong>€{amount.toFixed(2)}</strong> · {days} {bg?'дни до събитието':'days to event'}</p>
      <p className="text-xs text-slate-600 mt-1">{bg?'Над 30 дни: 100% минус такса до 3%. От 14 до 30 дни: 50%. Под 14 дни: 0%. Включено е само потвърдено капаро, преди такси.':'Over 30 days: 100% less up to 3%. 14–30 days: 50%. Under 14 days: 0%. Confirmed deposits only, before fees.'}</p>
      <Action id={b.id}/>
    </>}</div>
  </details>
}

export function ReviewCancellations(){
  const {isBg:bg}=useTranslation();
  const {items,failed}=useCases();
  return <details className="bg-white rounded-2xl border border-slate-200 p-5 mb-6 text-sm">
    <summary className="font-bold cursor-pointer">{bg?'Заявки за анулация':'Cancellation requests'} · {items.filter(c=>c.status==='REQUESTED').length}</summary>
    {failed&&<p>{bg?'Неуспешно зареждане':'Unable to load'}</p>}
    {!failed&&!items.length&&<p className="mt-3">{bg?'Няма заявки.':'No requests.'}</p>}
    {items.map(item=><article key={item.bookingId} className="py-4 mt-4 border-t space-y-3 break-words">
      <strong>{item.eventTitle} · {item.businessName} · {item.eventDate}</strong>
      <p className="font-mono text-xs">{item.bookingId} · {item.captureId}</p>
      <History item={item}/>
      {item.status==='REQUESTED'&&<Action id={item.bookingId} admin/>}
    </article>)}
  </details>
}
