import {useEffect,useState} from 'react';
import {collection,onSnapshot,query,where} from 'firebase/firestore';
import {onIdTokenChanged} from 'firebase/auth';
import {auth,db} from '../../services/firebase';
import {storage} from '../../services/storageService';
import {findCategory,matchesBusinessCategory} from '../../services/leadMatching';
import type {BusinessOffer} from '../../types';

export type Lead={
  id:string;source:'events'|'requests';sourceId:string;city:string;date:string;eventType:string;
  guestCount:number;services:string[];description:string;targetBusinessId:string;budgetMax:number;createdAt:string;
};
const types:Record<string,string>={Wedding:'Сватба',Birthday:'Рожден ден',Corporate:'Фирмено събитие','Corporate Event':'Фирмено събитие',Party:'Парти',Baptism:'Кръщене',Conference:'Конференция',Anniversary:'Годишнина',Other:'Събитие'};
export const eventName=(type:string,bg:boolean)=>bg?types[type]||type:type;
export const day=(date=new Date())=>date.toLocaleDateString('sv-SE',{timeZone:'Europe/Sofia'});
export const displayDate=(date:string,bg:boolean)=>new Date(date.slice(0,10)+'T12:00:00').toLocaleDateString(bg?'bg-BG':'en-GB',{day:'numeric',month:'short',year:'numeric'});

function useStream<T>(name:string,field:string,id:string,session:string,enabled=true){
  const key=JSON.stringify([session,id]);
  const [state,set]=useState<{key:string;items:T[];error?:string}>();
  useEffect(()=>{
    if(!enabled||!session)return;
    return onSnapshot(query(collection(db,name),where(field,'==',id)),snap=>{
      set({key,items:snap.docs.map(d=>({...d.data(),id:d.id} as T))});
    },err=>{
      console.warn('Business panel:',name,field,id?'business':'shared',err.code);
      set({key,items:[],error:err.code||'unknown'});
    });
  },[name,field,id,enabled,session,key]);
  const current=enabled&&state?.key===key?state:undefined;
  return {items:current?.items??[],loading:enabled&&!current,error:current?.error};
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
  const uid=storage.getCurrentUser()?.id;
  // The cached profile can render before Firebase has restored its session.
  // A denied listener terminates, so subscribe anew when auth changes or on retry.
  const [identity,setIdentity]=useState<{uid?:string;version:number}>();
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>onIdTokenChanged(auth,user=>{
    setIdentity(prev=>({uid:user?.uid,version:(prev?.version??0)+1}));
  }),[]);
  const signedOut=!!identity&&(!uid||identity.uid!==uid);
  const session=identity&&!signedOut?`${uid}:${identity.version}:${attempt}`:'';
  const shared=useStream<Lead>('opportunities','targetBusinessId','',session,withEvents);
  const direct=useStream<Lead>('opportunities','targetBusinessId',biz.id,session,withEvents);
  const sent=useStream<BusinessOffer>('offers','businessId',biz.id,session);
  const categories=storage.getCategories();
  const find=(value:string)=>findCategory(value,categories);
  const label=(value:string,bg:boolean)=>{
    const c=find(value);
    return (bg?c?.nameBg:c?.nameEn)||c?.name||value;
  };
  const today=day();
  const bookings=storage.getBookings().filter(b=>b.businessId===biz.id);
  const upcoming=bookings.filter(b=>b.eventDate>=today&&['CONFIRMED','IN_PROGRESS'].includes(b.status)).sort((a,b)=>a.eventDate.localeCompare(b.eventDate));
  const offers=[...sent.items].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  const rows=[...shared.items,...direct.items].filter(r=>r.date>=today).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(r=>{
    const services=Array.isArray(r.services)?r.services.filter((service):service is string=>typeof service==='string'):[];
    return {
      ...r,
      services,
      matches:!!r.targetBusinessId||matchesBusinessCategory(services,biz,categories),
      busy:!!biz.blockedDates?.includes(r.date)||upcoming.some(b=>b.eventDate===r.date),
      sent:offers.some(o=>o.opportunityId===r.id||(r.source==='requests'&&o.requestId===r.sourceId)),
    };
  });
  return {biz,rows,offers,bookings,upcoming,label,shared,direct,sent,signedOut,
    retry:()=>setAttempt(n=>n+1)};
}
