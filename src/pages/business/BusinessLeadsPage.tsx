import {useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowRight,CalendarCheck,Compass,MapPin,Send,Users} from 'lucide-react';
import {BusinessLayout} from '../../components/business/BusinessLayout';
import {MarketNotice} from '../../components/business/MarketNotice';
import {SendOfferModal} from '../../components/business/SendOfferModal';
import {useMarket,eventName,displayDate,day,type Lead} from '../../components/business/useMarket';
import {useTranslation} from '../../i18n/LanguageContext';
import {getCityDisplayName} from '../../data/bulgariaLocations';

export function BusinessLeadsPage({overview=false}:{overview?:boolean}){
  const {isBg:bg,language}=useTranslation();
  const market=useMarket();
  const {rows,biz,offers,upcoming,label,shared,direct,sent,signedOut}=market;
  const [params,setParams]=useSearchParams();
  const [search,setSearch]=useState('');
  const [date,setDate]=useState('');
  const [available,setAvailable]=useState(false);
  const [selected,select]=useState<Lead>();
  const matches=rows.filter(r=>r.matches);
  const fresh=matches.filter(r=>!r.sent&&!r.busy);
  const tabs=[
    {key:'mine',title:bg?'За моя бизнес':'For my business',items:matches},
    {key:'all',title:bg?'Всички събития':'All events',items:rows},
    {key:'direct',title:bg?'Директни':'Direct',items:rows.filter(r=>r.targetBusinessId)},
  ];
  const tab=tabs.find(t=>t.key===params.get('tab'))||tabs[0];
  const directOnly=!overview&&tab.key==='direct';
  const sources=directOnly?[direct]:[shared,direct];
  const checking=sources.some(s=>s.loading);
  const noAccess=signedOut||sources.every(s=>s.error);
  const offersUnknown=sent.loading||!!sent.error;
  const partial=[shared,direct].some(s=>s.loading||s.error);
  const count=(n:number,onlyDirect=false)=>n>0?n:(onlyDirect?direct.loading||direct.error:partial)?'—':0;
  const visible=overview?fresh.slice(0,4):tab.items.filter(r=>
    (!date||r.date===date)&&(!available||(!r.busy&&!r.sent))&&
    [r.city,getCityDisplayName(r.city,language),eventName(r.eventType,bg),r.description,...r.services.map(s=>label(s,bg))]
      .join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  const metrics=[
    {title:bg?'Подходящи без оферта':'Ready for an offer',value:offersUnknown?'—':count(fresh.length),path:'leads',Icon:Compass},
    {title:bg?'Изпратени оферти':'Sent offers',value:offersUnknown?'—':offers.length,path:'offers',Icon:Send},
    {title:bg?'Предстоящи резервации':'Upcoming bookings',value:upcoming.length,path:'bookings',Icon:CalendarCheck},
  ];
  return <BusinessLayout actions={overview?<Link className="vp-action" to="/business/leads?tab=all">{bg?'Всички събития':'All events'}<ArrowRight size={17}/></Link>:
    <Link className="text-sm text-teal-800 underline" to="/business/settings">{bg?'Категория':'Category'}: {label(biz.categoryId,bg)}</Link>}>
    {overview?<div className="grid sm:grid-cols-3 gap-3 mb-8">
      {metrics.map(({title,value,path,Icon},i)=><Link key={path} to={'/business/'+path} className={`vp-card flex items-center gap-4 hover:border-teal-500 ${i===0?'!bg-teal-800 text-white':''}`}>
        <Icon size={24}/><div><strong className="text-3xl">{value}</strong><p className="text-sm">{title}</p></div>
      </Link>)}
    </div>:<div className="space-y-4 mb-5">
      <div className="flex flex-wrap gap-2">{tabs.map(t=><button key={t.key} aria-pressed={tab.key===t.key} className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${tab===t?'bg-slate-900 text-white':'bg-white border border-slate-200'}`}
        onClick={()=>setParams({tab:t.key})}>{t.title} · {count(t.items.length,t.key==='direct')}</button>)}</div>
      <div className="grid sm:grid-cols-[1fr_auto_auto] items-center gap-3">
        <input type="search" className="vp-field" placeholder={bg?'Град, събитие или услуга':'City, event or service'} value={search} onChange={e=>setSearch(e.target.value)}/>
        <input type="date" aria-label={bg?'Дата':'Date'} min={day()} className="vp-field" value={date} onChange={e=>setDate(e.target.value)}/>
        <label className="text-sm flex gap-2 items-center"><input type="checkbox" className="accent-teal-700" checked={available} onChange={e=>setAvailable(e.target.checked)}/>{bg?'Свободна дата без оферта':'Available, no offer yet'}</label>
      </div>
    </div>}
    <div className={overview?'grid xl:grid-cols-[2fr_1fr] gap-6':''}>
      <section className="space-y-3 min-w-0">
        {overview&&<h2 className="text-lg font-bold">{bg?'Нови събития за вас':'New events for you'}</h2>}
        <MarketNotice market={market} directOnly={directOnly}/>
        {noAccess?null:checking&&!visible.length?<p role="status">…</p>:!visible.length?<div className="vp-card text-sm space-y-3">
            <p>{bg?'Няма събития за този избор.':'No events for this selection.'}</p>
            <Link to="/business/leads?tab=all" className="inline-block text-teal-800 font-bold" onClick={()=>{setSearch('');setDate('');setAvailable(false)}}>{bg?'Виж всички събития':'View all events'} →</Link>
          </div>:visible.map(r=><article key={r.id} className="vp-card">
            <div className="flex flex-wrap items-center gap-4">
              <div className="bg-teal-50 text-teal-900 rounded-xl text-center p-3 min-w-18">
                <strong className="block text-2xl">{r.date.slice(8)}</strong>
                <span className="text-xs">{new Date(r.date+'T12:00').toLocaleDateString(language,{month:'short',year:'numeric'})}</span>
              </div>
              <div className="mr-auto">
                <h3 className="text-lg font-bold">{eventName(r.eventType,bg)} {r.targetBusinessId&&<span className="vp-tag vp-match">{bg?'Директно':'Direct'}</span>}</h3>
                <div className="text-sm text-slate-600 flex items-center flex-wrap gap-2"><MapPin size={15}/>{getCityDisplayName(r.city,language)}<Users size={15}/>{r.guestCount} {bg?'гости':'guests'} {r.budgetMax>0&&` · €${r.budgetMax}`}</div>
              </div>
              {r.sent?<Link to="/business/offers" className="text-teal-800 font-semibold text-sm">{bg?'Изпратена оферта':'Offer sent'} →</Link>:
                <button className="vp-action" disabled={r.busy||offersUnknown} onClick={()=>select(r)}>{r.busy?(bg?'Заета дата':'Date booked'):(bg?'Направи оферта':'Make offer')}</button>}
            </div>
            {r.description&&<p className="text-sm text-slate-600 mt-4 whitespace-pre-wrap">{r.description}</p>}
            <div className="flex flex-wrap gap-2 mt-4">{r.services.map((s,i)=><span key={i} className={`vp-tag ${label(s,bg)===label(biz.categoryId,bg)?'vp-match':''}`}>{label(s,bg)}</span>)}
              {!r.services.length&&<span className="vp-tag">{bg?'Всички услуги':'All services'}</span>}
            </div>
          </article>)}
      </section>
      {overview&&<section><h2 className="text-lg font-bold mb-3">{bg?'Следва в календара':'Up next'}</h2>
        <div className="vp-card space-y-4 text-sm">
          {!upcoming.length&&<p>{bg?'Няма предстоящи резервации.':'No upcoming bookings.'}</p>}
          {upcoming.slice(0,5).map(b=><Link className="block border-b border-slate-100 pb-3" to="/business/bookings" key={b.id}><span className="text-teal-800">{displayDate(b.eventDate,bg)}</span><strong className="block">{b.eventTitle}</strong></Link>)}
          <Link className="block font-bold text-teal-800" to="/business/calendar">{bg?'Към календара':'Open calendar'} →</Link>
        </div>
      </section>}
    </div>
    {selected&&<SendOfferModal row={selected} onClose={()=>select(undefined)}/>}
  </BusinessLayout>
}
