import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {getFunctions,httpsCallable} from 'firebase/functions';
import {Send,X} from 'lucide-react';
import {app} from '../../services/firebase';
import {storage} from '../../services/storageService';
import {useToast} from '../common/ToastContext';
import {useTranslation} from '../../i18n/LanguageContext';
import {day,displayDate,eventName,type Lead} from './useMarket';

export function SendOfferModal({row,onClose}:{row:Lead;onClose:()=>void}){
  const {isBg:bg}=useTranslation();
  const {showToast}=useToast();
  const biz=storage.getActiveBusiness();
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState(false);
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const dialog=ref.current!;dialog.showModal();return ()=>dialog.close()},[]);
  const until=day(new Date(Date.now()+7*86400000));
  const terms=bg?'20% капаро, остатъкът се плаща директно на изпълнителя.':'20% deposit, balance paid directly to the provider.';
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(saving)return;
    const values=Object.fromEntries(new FormData(e.currentTarget));
    setSaving(true);setError(false);
    try{
      await httpsCallable(getFunctions(app,'europe-west1'),'sendProposal')({
        ...values,businessId:biz.id,opportunityId:row.id,date:row.date,price:Number(values.price),
        durationHours:Number(values.durationHours),includedServices:String(values.includedServices).split('\n'),paymentTerms:terms,
      });
      showToast(bg?'Офертата е изпратена.':'Offer sent.','success');
      onClose();
    }catch{setError(true);setSaving(false)}
  }
  return createPortal(<dialog ref={ref} aria-modal="true" aria-labelledby="proposal-title" onCancel={e=>{e.preventDefault();if(!saving)onClose()}}
    className="m-auto w-[min(94vw,540px)] max-h-[92dvh] rounded-3xl backdrop:bg-slate-950/50 text-slate-800">
    <form className="p-5 sm:p-7 space-y-4" onSubmit={submit}>
      <div className="flex items-center justify-between"><h2 className="font-bold text-xl" id="proposal-title">{bg?'Индивидуална оферта':'Custom offer'}</h2>
        <button type="button" disabled={saving} onClick={onClose} aria-label={bg?'Затвори':'Close'}><X/></button>
      </div>
      <p className="text-sm text-teal-800">{biz.name} → {eventName(row.eventType,bg)} · {row.city} · {displayDate(row.date,bg)}</p>
      <div className="grid grid-cols-2 gap-3">
        <label className="vp-label">{bg?'Обща цена (€)':'Total price (€)'}<input className="vp-field" required name="price" type="number" step=".01" min=".01" max="100000"/></label>
        <label className="vp-label">{bg?'Часове':'Hours'}<input className="vp-field" required name="durationHours" type="number" step=".25" min=".25" max="720"/></label>
      </div>
      <label className="vp-label">{bg?'Предложение към клиента':'Proposal'}<textarea className="vp-field" name="description" rows={3} required maxLength={2000}/></label>
      <label className="vp-label">{bg?'Включени услуги (по една на ред)':'Included services (one per line)'}<textarea className="vp-field" name="includedServices" rows={3} required defaultValue={biz.categoryName}/></label>
      <label className="vp-label">{bg?'Допълнителни услуги и цени':'Optional extras and prices'}<input name="extras" maxLength={500} className="vp-field"/></label>
      <label className="vp-label">{bg?'Валидна до':'Valid until'}<input className="vp-field" name="validUntil" type="date" min={day()} max={row.date} defaultValue={until<row.date?until:row.date} required/></label>
      <p className="text-xs text-slate-600">{terms}</p>
      {error&&<p role="alert" className="text-sm text-red-700">{bg?'Неуспешно изпращане. Проверете данните, свободната дата и дали вече има оферта.':'Could not send. Check details, availability and previous offers.'}</p>}
      <button className="vp-action w-full disabled:opacity-50 cursor-pointer" disabled={saving}><Send size={16}/>{saving?'…':bg?'Изпрати оферта':'Send offer'}</button>
    </form>
  </dialog>,document.body);
}
