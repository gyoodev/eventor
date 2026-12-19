import { useState,useEffect } from 'react';
import { Bell } from 'lucide-react';
import { doc,onSnapshot,setDoc } from 'firebase/firestore';
import { auth,db } from '../../services/firebase';
import { useTranslation } from '../../i18n/LanguageContext';

const initial={tasks:true,offers:true,payments:true,inApp:true,email:false};
export function Reminders({uid}:{uid:string}) {
  const {isBg:bg}=useTranslation();
  const [prefs,setPrefs]=useState(initial);
  const [state,setState]=useState('loading');
  useEffect(()=>onSnapshot(doc(db,'reminderPreferences',uid),snap=>{
    if(snap.metadata.hasPendingWrites) return;
    if(snap.exists()) setPrefs(snap.data() as typeof initial);
    setState(snap.exists()?'saved':'new');
  },()=>setState('error')),[uid]);
  const labels={tasks:bg?'Задачи':'Tasks',offers:bg?'Изтичащи оферти':'Expiring offers',payments:bg?'Плащания':'Payments',inApp:bg?'В приложението':'In app',email:bg?'Имейл':'Email'};
  async function save(){
    setState('saving');
    try {await setDoc(doc(db,'reminderPreferences',uid),{...prefs,bg});setState('saved')}
    catch {setState('error')}
  }
  return <details className="ep-card p-5 text-sm">
    <summary className="cursor-pointer font-bold"><Bell className="inline mx-2 text-cyan-700" size={17}/>{bg?'Автоматични напомняния':'Automatic reminders'}</summary>
    <p className="mt-4 text-slate-600">{bg?'За днес и утре, в 09:00 и 17:00 ч. българско време. За остатъка по резервация се използва датата на събитието, ако няма друг срок.':'For today and tomorrow, checked at 09:00 and 17:00 Sofia time. The event date is used if no other payment deadline is set.'}</p>
    <fieldset disabled={state==='loading'||state==='saving'} className="flex flex-wrap gap-4 my-4">
      {(Object.keys(labels) as (keyof typeof initial)[]).map(k=><label key={k} className="inline-flex items-center gap-2">
        <input type="checkbox" className="accent-teal-600 size-4" checked={prefs[k]} onChange={e=>{setPrefs({...prefs,[k]:e.target.checked});setState('new')}}/>{labels[k]}
      </label>)}
    </fieldset>
    {prefs.email&&!auth.currentUser?.emailVerified&&<p className="text-amber-700 mb-2">{bg?'Имейли се изпращат само до потвърден адрес.':'Only verified email addresses receive reminders.'}</p>}
    <button disabled={state==='loading'||state==='saving'} className="rounded-xl bg-slate-900 px-4 py-2 text-white" onClick={save}>{bg?'Запази настройките':'Save preferences'}</button>
    <span role="status" className="ml-3">{state==='error'?(bg?'Неуспешна синхронизация':'Could not sync'):state==='saved'?(bg?'Запазено':'Saved'):state==='saving'?'…':''}</span>
  </details>;
}
