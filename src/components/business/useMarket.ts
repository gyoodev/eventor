import {useEffect,useState} from 'react';
import {collection,onSnapshot,query,where} from 'firebase/firestore';
import {db} from '../../services/firebase';
import {storage} from '../../services/storageService';
import type {BusinessOffer} from '../../types';

export type Lead={
  id:string;source:'events'|'requests';sourceId:string;city:string;date:string;eventType:string;
  guestCount:number;services:string[];description:string;targetBusinessId:string;budgetMax:number;createdAt:string;
};
const types:Record<string,string>={Wedding:'Сватба',Birthday:'Рожден ден',Corporate:'Фирмено събитие','Corporate Event':'Фирмено събитие',Party:'Парти',Baptism:'Кръщене',Conference:'Конференция',Anniversary:'Годишнина',Other:'Събитие'};
export const eventName=(type:string,bg:boolean)=>bg?types[type]||type:type;
export const day=(date=new Date())=>date.toLocaleDateString('sv-SE',{timeZone:'Europe/Sofia'});
export const displayDate=(date:string,bg:boolean)=>new Date(date.slice(0,10)+'T12:00:00').toLocaleDateString(bg?'bg-BG':'en-GB',{day:'numeric',month:'short',year:'numeric'});

function useStream<T>(name:string,field:string,id:string,enabled=true){
  const [state,set]=useState<{id:string;items:T[];error:boolean}>();
  useEffect(()=>{
    if(!enabled)return;
    return onSnapshot(query(collection(db,name),where(field,'==',id)),snap=>{
      set({id,items:snap.docs.map(d=>({...d.data(),id:d.id} as T)),error:false});
    },()=>set({id,items:[],error:true}));
  },[name,field,id,enabled]);
  return {items:state?.id===id?state.items:[],loading:enabled&&state?.id!==id,error:state?.error};
}

export function useMarket(withEvents=true){
  const [,refresh]=useState(0);
  useEffect(()=>{
    const tick=()=>refresh(n=>n+1);
    const stop=storage.subscribe(tick);
    const timer=setInterval(tick,60000);
    return ()=>{stop();clearInterval(timer)};
  },[]);
  const biz=storage.getActiveBusiness();
  const shared=useStream<Lead>('opportunities','targetBusinessId','',withEvents);
  const direct=useStream<Lead>('opportunities','targetBusinessId',biz.id,withEvents);
  const sent=useStream<BusinessOffer>('offers','businessId',biz.id);
  const categories=storage.getCategories();
  const find=(value:string)=>categories.find(c=>[c.id,c.name,c.nameBg,c.nameEn,c.slug].some(s=>s&&s.toLowerCase()===value.toLowerCase()));
  const own=find(biz.categoryId)||find(biz.categoryName);
  const label=(value:string,bg:boolean)=>{
    const c=find(value);
    return (bg?c?.nameBg:c?.nameEn)||c?.name||value;
  };
  const today=day();
  const bookings=storage.getBookings().filter(b=>b.businessId===biz.id);
  const upcoming=bookings.filter(b=>b.eventDate>=today&&['CONFIRMED','IN_PROGRESS'].includes(b.status)).sort((a,b)=>a.eventDate.localeCompare(b.eventDate));
  const offers=[...sent.items].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  const rows=[...shared.items,...direct.items].filter(r=>r.date>=today).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(r=>({
    ...r,
    matches:!!r.targetBusinessId||!r.services.length||r.services.some(s=>s===biz.categoryName||s===biz.categoryId||(own&&find(s)?.id===own.id)),
    busy:!!biz.blockedDates?.includes(r.date)||upcoming.some(b=>b.eventDate===r.date),
    sent:offers.some(o=>o.opportunityId===r.id||(r.source==='requests'&&o.requestId===r.sourceId)),
  }));
  return {biz,rows,offers,bookings,upcoming,label,loading:[shared,direct,sent].some(s=>s.loading),error:[shared,direct,sent].some(s=>s.error)};
}
