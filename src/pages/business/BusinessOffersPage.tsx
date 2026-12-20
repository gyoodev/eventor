import {Link} from 'react-router-dom';
import {BusinessLayout} from '../../components/business/BusinessLayout';
import {MarketNotice} from '../../components/business/MarketNotice';
import {day,displayDate,eventName,useMarket} from '../../components/business/useMarket';
import {useTranslation} from '../../i18n/LanguageContext';
import {getCityDisplayName} from '../../data/bulgariaLocations';

export function BusinessOffersPage(){
  const market=useMarket(false);
  const {offers,sent,signedOut}=market;
  const {isBg:bg,language}=useTranslation();
  const names={Pending:'Изпратена',Accepted:'Приета',Declined:'Отказана',Expired:'Изтекла'};
  return <BusinessLayout actions={<Link to="/business/leads" className="vp-action">{bg?'Намери събитие':'Find an event'}</Link>}>
    <div className="grid gap-3">
      <MarketNotice market={market}/>
      {signedOut||sent.error?null:sent.loading?'…':!offers.length?
        <p className="vp-card">{bg?'Все още няма изпратени оферти.':'No offers sent yet.'}</p>:offers.map(o=>{
          const status=o.status==='Pending'&&o.validUntil.slice(0,10)<day()?'Expired':o.status;
          return <details key={o.id} className="vp-card">
            <summary className="flex items-center flex-wrap gap-4 cursor-pointer">
              <div className="mr-auto"><strong>{eventName(o.requestEventTitle,bg)} · {getCityDisplayName(o.requestCity,language)}</strong>
                <p className="text-sm text-slate-600">{displayDate(o.requestDate,bg)} · {o.requestCategory}</p>
              </div>
              <span className={`vp-tag ${status==='Accepted'?'vp-match':''}`}>{bg?names[status]:status}</span>
              <strong>€{o.price}</strong><span>⌄</span>
            </summary>
            <div className="mt-4 border-t border-slate-100 pt-4 text-sm space-y-3">
              <p>{o.description}</p><p>{o.durationHours} {bg?'ч.':'h'} · {o.includedServices.join(' · ')}</p>
              <p>{o.extras}</p><p>{o.paymentTerms}</p>
              <p>{bg?'Изпратена на':'Sent'} {displayDate(o.createdAt,bg)} · {bg?'Валидна до':'Valid until'} {displayDate(o.validUntil,bg)}</p>
            </div>
          </details>
        })}
    </div>
  </BusinessLayout>
}
