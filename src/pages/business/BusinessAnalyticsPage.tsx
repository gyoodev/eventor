import {useState} from 'react';
import {BusinessLayout} from '../../components/business/BusinessLayout';
import {MarketNotice} from '../../components/business/MarketNotice';
import {day,useMarket} from '../../components/business/useMarket';
import {useTranslation} from '../../i18n/LanguageContext';

export function BusinessAnalyticsPage(){
  const market=useMarket(false);
  const {offers,bookings}=market;
  const unavailable=market.sent.loading||market.sent.error;
  const {isBg:bg}=useTranslation();
  const [period,setPeriod]=useState('30');
  const start=period==='year'?day().slice(0,4)+'-01-01':day(new Date(Date.now()-(Number(period)-1)*86400000));
  const sent=offers.filter(o=>o.createdAt>=start);
  const accepted=sent.filter(o=>o.status==='Accepted');
  const reserved=bookings.filter(b=>b.createdAt>=start&&b.status!=='CANCELLED');
  const metrics=[
    [bg?'Изпратени оферти':'Sent offers',unavailable?'—':sent.length],
    [bg?'Приети оферти':'Accepted offers',unavailable?'—':accepted.length],
    [bg?'Успеваемост':'Acceptance rate',sent.length?`${Math.round(100*accepted.length/sent.length)}%`:'—'],
    [bg?'Резервации':'Bookings',reserved.length],
  ];
  const months=Array.from(new Set(reserved.map(b=>b.createdAt.slice(0,7)))).sort().map(month=>{
    const list=reserved.filter(b=>b.createdAt.startsWith(month));
    return {month,count:list.length,total:list.reduce((sum,b)=>sum+b.totalAmount,0)};
  });
  const csv=['Month,Bookings,Value EUR',...months.map(m=>`${m.month},${m.count},${m.total.toFixed(2)}`)].join('\n');
  return <BusinessLayout actions={<select className="vp-field" aria-label={bg?'Период':'Period'} value={period} onChange={e=>setPeriod(e.target.value)}>
    <option value="30">{bg?'30 дни':'30 days'}</option><option value="90">{bg?'90 дни':'90 days'}</option><option value="year">{bg?'Тази година':'This year'}</option>
  </select>}>
    <MarketNotice market={market}/>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-5">{metrics.map(([title,value])=><div key={title} className="vp-card text-sm">{title}<strong className="block text-3xl mt-2">{value}</strong></div>)}</div>
      <section className="vp-card space-y-5">
        <div className="flex flex-wrap gap-3 justify-between"><h2 className="font-bold">{bg?'Стойност на резервациите по месец на заявяване':'Booking value by month created'}</h2>
          <a className="text-teal-800 underline" download="eventor.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent(csv)}>CSV ↓</a></div>
        {!months.length&&<p>{bg?'Няма резервации за периода.':'No bookings for this period.'}</p>}
        {months.map(m=><div key={m.month}>
          <div className="flex justify-between text-sm mb-2"><span>{m.month} · {m.count}</span>€{m.total.toFixed(2)}</div>
          <div className="bg-teal-600 rounded-full h-2" style={{width:`${m.total/Math.max(1,...months.map(x=>x.total))*100}%`}}/>
        </div>)}
      </section>
  </BusinessLayout>
}
