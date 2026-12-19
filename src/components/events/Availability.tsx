import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { db } from '../../services/firebase';
import { storage } from '../../services/storageService';
import { recommendations } from '../../services/planning';
import { useTranslation } from '../../i18n/LanguageContext';
import type { CustomerEvent } from '../../types';

type Slot = {businessId:string;date:string;state:string;until:number};
export function useAvailability(value:string, field:'date'|'businessId'='date') {
  const [snapshot,setSnapshot]=useState<{key:string;slots:Slot[];failed?:boolean}>();
  const [now,setNow]=useState(Date.now);
  const key=field+value;
  useEffect(()=>{
    if (!value) return;
    return onSnapshot(query(collection(db,'availability'),where(field,'==',value)),snap=>{
      setNow(Date.now());
      setSnapshot({key,slots:snap.docs.map(d=>d.data() as Slot)});
    },()=>setSnapshot({key,slots:[],failed:true}));
  },[value,field,key]);
  const busy=useMemo(()=>new Set((snapshot?.key===key?snapshot.slots:[])
    .filter(s=>s.state!=='HELD'||s.until>now).map(s=>field==='date'?s.businessId:s.date)),[snapshot,key,now,field]);
  useEffect(()=>{
    const next=Math.min(...(snapshot?.slots||[]).filter(s=>s.state==='HELD'&&s.until>now).map(s=>s.until));
    if (!Number.isFinite(next)) return;
    const timer=setTimeout(()=>setNow(Date.now()),Math.max(1,next-Date.now()+10));
    return ()=>clearTimeout(timer);
  },[snapshot,now]);
  return {busy,loading:!!value&&snapshot?.key!==key,failed:snapshot?.key===key&&snapshot.failed};
}

export function SuggestedVendors({event}:{event:CustomerEvent}) {
  const {isBg:bg}=useTranslation();
  const {busy,loading,failed}=useAvailability(event.date);
  const [vendors,setVendors]=useState(()=>storage.getBusinesses());
  useEffect(()=>storage.subscribe(()=>setVendors(storage.getBusinesses())),[]);
  const matches=recommendations(event,vendors,busy);
  return <section className="ep-card p-5 sm:p-6 space-y-4">
    <h3 className="font-bold flex items-center gap-2"><Sparkles size={18} className="text-cyan-600"/>{bg?'Предложения за събитието':'Matches for your event'}</h3>
    <p className="text-xs text-slate-500">{event.date} · {event.city} · {event.guestCount} {bg?'гости':'guests'} · €{event.budget}</p>
    {failed ? <p>{bg?'Неуспешна проверка на датата.':'Could not check the date.'}</p> : loading ? '…' :
      matches.length ? matches.map(({b,capacity,price,packageName,local})=>
      <Link key={b.id} to={`/business/${b.slug}?event=${encodeURIComponent(event.id)}`} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-cyan-50">
        <img src={b.logoImage || b.coverImage} alt="" className="size-12 rounded-xl object-cover"/>
        <div className="min-w-0 flex-1"><strong className="block truncate text-sm">{b.name}</strong>
          <div className="text-xs text-slate-600">{packageName || b.categoryName} · {local ? b.city : `${b.city} (${bg?'проверете района':'check coverage'})`}</div>
          <div className="text-xs text-teal-700">{bg?'В бюджета':'Within budget'} · {capacity?`${bg?'до':'up to'} ${capacity} ${bg?'гости':'guests'}`:(bg?'уточнете капацитета':'confirm capacity')}</div>
        </div><strong className="text-sm">€{price}</strong>
      </Link>) : <p>{bg?'Няма подходящи предложения за тези условия.':'No matches for these criteria.'}</p>}
    <Link className="text-cyan-700 text-sm font-bold block" to={`/businesses?date=${event.date}&city=${encodeURIComponent(event.city)}`}>{bg?'Всички за тази дата':'Browse this date'} →</Link>
  </section>;
}
