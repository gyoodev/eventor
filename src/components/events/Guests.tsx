import { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, getDoc, onSnapshot, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { Copy, MailOpen, Trash2 } from 'lucide-react';
import { db } from '../../services/firebase';
import { storage } from '../../services/storageService';
import { guestTotals } from '../../services/planning';
import { useTranslation } from '../../i18n/LanguageContext';
import type { CustomerEvent } from '../../types';

type Guest = {
  id:string; name:string; status:'waiting'|'yes'|'no'; count:number; menu:string;
  title:string; date:string; venue:string; maxGuests:number;
};
const menus = (bg:boolean):Record<string,string>=>({
  standard:bg?'Стандартно':'Standard', vegetarian:bg?'Вегетарианско':'Vegetarian', vegan:bg?'Веган':'Vegan',
});
const button='rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white px-4 py-3 text-sm font-bold disabled:opacity-50 cursor-pointer';
const inviteUrl=(id:string)=>`${location.origin}/invite#${id}`;

export function Guests({event,summary=false}:{event:CustomerEvent;summary?:boolean}) {
  const {isBg:bg}=useTranslation();
  const [guests,setGuests]=useState<Guest[]>([]);
  const [name,setName]=useState('');
  const [seats,setSeats]=useState(1);
  const [rate,setRate]=useState(event.menuPrice || 0);
  const [busy,setBusy]=useState(false);
  const [feedback,setFeedback]=useState('');
  const [failed,setFailed]=useState(false);
  useEffect(()=>onSnapshot(query(collection(db,'invitations'),where('ownerId','==',event.customerId),where('eventId','==',event.id)),
    snap=>setGuests(snap.docs.map(d=>({...d.data(),id:d.id} as Guest))),()=>setFailed(true)),[event.id,event.customerId]);
  const {confirmed,catering}=guestTotals(guests,rate);
  const options=menus(bg);
  const error=bg?'Неуспешна синхронизация. Проверете връзката и достъпа си.':'Sync failed. Check your connection and permissions.';
  async function run(action:()=>Promise<void>){
    setBusy(true);setFeedback('');
    try { await action(); } catch {setFeedback(error)} finally {setBusy(false)}
  }
  return <section className="ep-card p-5 sm:p-7 space-y-5">
    <h2 className="font-bold text-lg flex items-center gap-2"><MailOpen className="text-teal-600" size={20}/>
      {summary?(bg?'Прогноза за кетъринг':'Catering forecast'):(bg?'Списък с гости':'Guest list')}</h2>
    {failed ? <p role="alert">{error}</p> : <div className="grid gap-3 sm:grid-cols-3 text-sm">
      <div className="bg-teal-50 rounded-2xl p-4 text-teal-900">{bg?'Потвърдени места':'Confirmed seats'}<strong className="block text-xl">{confirmed} / {event.guestCount}</strong></div>
      <div className="bg-slate-50 rounded-2xl p-4">{bg?'Без отговор':'Awaiting reply'}<strong className="block text-xl">{guests.filter(g=>g.status==='waiting').length}</strong></div>
      <div className="bg-cyan-50 rounded-2xl p-4 text-cyan-900">{confirmed} × €{rate} <strong className="block text-xl">€{catering.toFixed(2)}</strong></div>
    </div>}
    <label className="flex items-center gap-3 text-sm">{bg?'Цена на меню (€)':'Price per person (€)'}
      <input type="number" min="0" max="100000" step=".01" className="ep-input !w-32" value={rate || ''}
        onChange={e=>setRate(Math.min(100000,Math.max(0,Number(e.target.value))))}
        onBlur={()=>storage.saveEvent({...event,menuPrice:rate})} />
    </label>
    <p className="text-xs text-slate-600">{bg?'Прогнозата се обновява с отговорите и не се отчита като платен разход.':'Replies update this estimate. Actual spending is tracked separately.'}</p>
    {!summary && <>
      <form className="flex flex-wrap gap-3 items-end" onSubmit={e=>{
        e.preventDefault();
        if (!name.trim()) return;
        void run(async()=>{
          const id=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');
          await setDoc(doc(db,'invitations',id),{eventId:event.id,ownerId:event.customerId,name:name.trim(),maxGuests:seats,
            title:event.title,date:`${event.date} ${event.time||''}`,venue:[event.venueName,event.city].filter(Boolean).join(', '),
            status:'waiting',count:0,menu:''});
          setName('');setSeats(1);
        });
      }}>
        <label className="text-sm flex-1 min-w-40">{bg?'Име на госта':'Guest name'}<input className="ep-input mt-2" required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
        <label className="text-sm">{bg?'Места с придружители':'Seats including companions'}<select className="ep-input mt-2" value={seats} onChange={e=>setSeats(+e.target.value)}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
        <button disabled={busy||failed} className={button}>{bg?'Създай покана':'Create invite'}</button>
      </form>
      <p className="text-xs text-slate-500">{bg?'Споделяйте личния линк само с госта. Всеки с линка може да промени отговора. Изтриването прекратява достъпа.':'Share only with the invited guest. Anyone with the link can edit the reply. Delete to revoke access.'}</p>
      <div role="status" className="text-sm break-all select-all">{feedback}</div>
      {guests.map(g=><div key={g.id} className="border-t border-slate-100 pt-4 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-36 break-words"><strong>{g.name}</strong>
          <p className="text-sm text-slate-600">{g.status==='yes'?`${g.count} / ${g.maxGuests} · ${options[g.menu]}`:g.status==='no'?(bg?'Отказ':'Declined'):(bg?'Очаква отговор':'Awaiting reply')}</p>
        </div>
        <button className="inline-flex items-center gap-2 text-sm font-bold text-cyan-700" onClick={async()=>{
          try{ await navigator.clipboard.writeText(inviteUrl(g.id));setFeedback(bg?'Линкът е копиран.':'Link copied.'); }
          catch {setFeedback(inviteUrl(g.id))}
        }}><Copy size={16}/>{bg?'Копирай покана':'Copy invite'}</button>
        <button disabled={busy} aria-label={`${bg?'Изтрий':'Delete'} ${g.name}`} className="text-rose-600 p-2" onClick={()=>{
          if (confirm(bg?'Изтриване на поканата и отговора?':'Delete invitation and reply?')) void run(()=>deleteDoc(doc(db,'invitations',g.id)));
        }}><Trash2 size={17}/></button>
      </div>)}
    </>}
  </section>;
}

export function InvitationPage(){
  const {isBg:bg}=useTranslation();
  const id=location.hash.slice(1);
  const [guest,setGuest]=useState<Guest>();
  const [failed,setFailed]=useState(false);
  const [saved,setSaved]=useState(false);
  const [busy,setBusy]=useState(false);
  const [count,setCount]=useState(1);
  const [menu,setMenu]=useState('standard');
  useEffect(()=>{
    if(!/^[a-f0-9]{64}$/.test(id)){setFailed(true);return}
    getDoc(doc(db,'invitations',id)).then(d=>{
      if (!d.exists()) throw Error();
      const g=d.data() as Guest;
      setGuest(g);setCount(g.count||1);setMenu(g.menu||'standard');
    }).catch(()=>setFailed(true));
  },[id]);
  async function reply(yes:boolean){
    setBusy(true);
    try {
      await updateDoc(doc(db,'invitations',id),{status:yes?'yes':'no',count:yes?count:0,menu:yes?menu:''});
      setGuest(g=>g&&({...g,status:yes?'yes':'no'}));setSaved(true);
    } catch {setFailed(true)} finally {setBusy(false)}
  }
  return <main className="px-4 py-16 bg-gradient-to-br from-teal-50 via-white to-cyan-100">
    <div className="ep-card max-w-lg mx-auto p-7 sm:p-10 text-center space-y-5 break-words">
      <MailOpen className="mx-auto text-teal-600" size={38}/>
      {failed?(bg?'Поканата е недостъпна. Проверете линка и връзката си.':'Invitation unavailable. Check your link and connection.'):!guest?'…':<>
        <p className="text-sm text-teal-700">{guest.name}, {bg?'каним Ви на':'you are invited to'}</p>
        <h1 className="text-3xl font-bold">{guest.title}</h1><p>{guest.date}<br/>{guest.venue}</p>
        {guest.status!=='waiting' && <p role="status" className="text-teal-700 font-bold">{guest.status==='yes'?(bg?'Присъствието е потвърдено.':'Attendance confirmed.'):(bg?'Отказът е записан.':'Decline saved.')}</p>}
        {saved?<button className="text-cyan-700" onClick={()=>setSaved(false)}>{bg?'Промени отговора':'Change reply'}</button>:<>
          <label className="block text-left text-sm">{bg?'Брой гости, включително Вас':'Guests including yourself'}<select className="ep-input mt-2" value={count} onChange={e=>setCount(+e.target.value)}>{Array.from({length:guest.maxGuests},(_,i)=><option key={i}>{i+1}</option>)}</select></label>
          <label className="block text-left text-sm">{bg?'Меню за групата':'Menu for the group'}<select className="ep-input mt-2" value={menu} onChange={e=>setMenu(e.target.value)}>{Object.entries(menus(bg)).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
          <button disabled={busy} className={button} onClick={()=>reply(true)}>{bg?'Потвърждавам':'Confirm attendance'}</button>
          <button disabled={busy} className="block mx-auto text-slate-600" onClick={()=>reply(false)}>{bg?'Няма да присъствам':'Decline invitation'}</button>
        </>}
      </>}
    </div>
  </main>
}
