import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, BriefcaseBusiness, CalendarHeart, Lightbulb } from 'lucide-react';
import { useTranslation } from '../../i18n/LanguageContext';
import { calculateDepositQuote } from '../../services/payments/pricing';
import { guideContent } from './guideContent';

export function GuideSwitcher({ business }: { business: boolean }) {
  const { isBg } = useTranslation();
  return <nav aria-label={isBg?'Вид профил':'Profile type'} className="mx-auto grid max-w-lg grid-cols-2 rounded-2xl bg-slate-200/75 p-1.5 gap-1">
    {[
      { key:'customer', active:!business, Icon:CalendarHeart, label:isBg?'За клиенти':'For customers' },
      { key:'business', active:business, Icon:BriefcaseBusiness, label:isBg?'За бизнеса':'For businesses' },
    ].map(({ key, active, Icon, label }) =>
      <Link key={key} to={`?profile=${key}`} aria-current={active?'page':undefined}
        className={`flex justify-center items-center gap-2 text-sm sm:text-base font-bold py-3 rounded-xl ${active?'bg-slate-900 text-white shadow-sm':'text-slate-700 hover:bg-white'}`}>
        <Icon size={18}/>{label}
      </Link>
    )}
  </nav>;
}

function DepositExample() {
  const { isBg } = useTranslation();
  const [price,setPrice] = useState('1200');
  const amount=Number(price);
  const quote=amount>=3 && amount<=100000 && Math.round(amount*100)/100===amount
    ? calculateDepositQuote(amount) : null;
  const money = new Intl.NumberFormat(isBg?'bg-BG':'en-IE',{style:'currency',currency:'EUR'});
  return <section className="mt-6 rounded-2xl bg-slate-50 p-4 sm:p-6">
    <h3 className="font-bold">{isBg?'Пример за онлайн плащане':'Online payment example'}</h3>
    <label className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
      {isBg?'Цена на услугата (€)':'Service price (€)'}
      <input type="number" min="3" max="100000" step="0.01" value={price} onChange={e=>setPrice(e.target.value)}
        className="w-36 rounded-xl border border-slate-300 bg-white p-2 text-right"/>
    </label>
    <div aria-live="polite">
      {quote?<dl className="text-sm space-y-2 mt-4 tabular-nums">
        {[
          [isBg?'Капаро (20%)':'Deposit (20%)',quote.depositAmount],
          [isBg?'Такса (2%)':'Platform fee (2%)',quote.platformFee],
          [isBg?'Плащане сега':'Pay now',quote.totalCharged],
          [isBg?'Директно на бизнеса':'Pay provider later',quote.balanceDueLater],
          [isBg?'Общо с таксата':'Total including fee',quote.totalCharged+quote.balanceDueLater],
        ].map(([label,value],index)=><div key={label} className={`flex flex-wrap gap-2 justify-between ${index===2||index===4?'border-t border-slate-200 pt-2 font-bold text-teal-800':''}`}>
          <dt>{label}</dt><dd>{money.format(Number(value))}</dd>
        </div>)}
      </dl>:<p className="text-sm mt-3">{isBg?'Въведете сума от €3 до €100 000 с до два знака след десетичната запетая.':'Enter €3–€100,000 with up to two decimal places.'}</p>}
    </div>
  </section>;
}

export function GuideChapters({ business }: { business: boolean }) {
  const { isBg }=useTranslation();
  const [params,setParams]=useSearchParams();
  const chapters=guideContent(isBg,business);
  const index=Math.max(0,chapters.findIndex(c=>c.id===params.get('topic')));
  const chapter=chapters[index];
  const profile=business?'business':'customer';
  const topicLink=(id:string)=>`?profile=${profile}&topic=${id}`;
  const heading=useRef<HTMLHeadingElement>(null);
  const previous=useRef(chapter.id);
  useEffect(()=>{
    if(previous.current===chapter.id)return;
    previous.current=chapter.id;
    heading.current?.focus({preventScroll:true});
    heading.current?.scrollIntoView({block:'start'});
  },[chapter.id]);
  return <div className="grid gap-5 lg:grid-cols-[290px_minmax(0,1fr)] items-start">
    <nav aria-label={isBg?'Теми':'Topics'} className="rounded-3xl bg-white border border-slate-200 p-3">
      <label className="block lg:hidden text-xs font-bold text-slate-600">
        {isBg?'Изберете тема':'Choose a topic'}
        <select className="mt-2 w-full min-w-0 p-3 rounded-xl text-sm bg-teal-50 text-teal-900" value={chapter.id}
          onChange={e=>setParams({profile,topic:e.target.value})}>
          {chapters.map((c,i)=><option key={c.id} value={c.id}>{i+1}. {c.title}</option>)}
        </select>
      </label>
      <div className="hidden lg:block">
        <h2 className="px-3 py-2 mb-2 font-bold text-slate-500 text-xs uppercase tracking-widest">{isBg?'Съдържание':'Contents'}</h2>
        {chapters.map(({ id,title,icon:Icon },i)=>
          <Link to={topicLink(id)} key={id} aria-current={i===index?'step':undefined}
            className={`flex items-center px-3 py-3 gap-3 rounded-xl text-sm font-semibold ${i===index?'text-teal-900 bg-teal-50':'text-slate-600 hover:bg-slate-50'}`}>
            <Icon className="shrink-0" size={17}/>{title}
          </Link>)}
      </div>
    </nav>
    <article aria-labelledby="guide-topic" className="min-w-0 bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 lg:p-10 text-slate-900">
      <div className="flex items-center gap-3 mb-4 text-xs font-bold text-teal-800">
        {isBg?'Тема':'Topic'} {index+1} / {chapters.length}
        <div className="bg-slate-100 h-1.5 flex-1 rounded-full"><div className="bg-teal-500 h-full rounded-full" style={{width:`${(index+1)*100/chapters.length}%`}}/></div>
      </div>
      <h2 id="guide-topic" ref={heading} tabIndex={-1} className="scroll-mt-40 outline-none text-2xl sm:text-3xl font-extrabold tracking-tight">{chapter.title}</h2>
      <ol className="space-y-5 my-6">
        {chapter.steps.map((text,i)=><li className="flex gap-3 sm:gap-4 text-slate-700 leading-relaxed" key={i}>
          <span aria-hidden="true" className="grid place-items-center size-7 shrink-0 rounded-full bg-teal-50 text-teal-800 font-bold text-sm">{i+1}</span>
          <span>{text}</span>
        </li>)}
      </ol>
      {chapter.id==='payments'&&<DepositExample/>}
      <aside className="flex gap-3 bg-cyan-50 p-4 rounded-2xl text-sm text-cyan-950 leading-relaxed my-5"><Lightbulb className="shrink-0 mt-0.5" size={18}/>{chapter.note}</aside>
      <div className="flex flex-wrap gap-x-5 gap-y-3">
        {chapter.links.map(([label,to])=><Link className="inline-flex items-center gap-1 text-sm font-bold text-teal-800 hover:underline" key={to} to={to}>{label}<ArrowUpRight size={15}/></Link>)}
      </div>
      <div className="border-t border-slate-100 mt-7 pt-5 flex flex-wrap gap-4 items-center justify-between text-sm font-bold">
        {index>0&&<Link className="flex gap-2 items-center text-slate-600" to={topicLink(chapters[index-1].id)}><ArrowLeft size={16}/>{isBg?'Назад':'Previous'}</Link>}
        <Link className="flex ml-auto gap-2 items-center bg-teal-700 hover:bg-teal-800 text-white px-4 py-3 rounded-xl" to={topicLink(chapters[index+1]?.id??'start')}>
          {chapters[index+1]?.title??(isBg?'Към началото':'Back to start')}<ArrowRight className="shrink-0" size={16}/>
        </Link>
      </div>
    </article>
  </div>;
}
