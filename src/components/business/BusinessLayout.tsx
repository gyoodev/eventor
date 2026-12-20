import React, {useEffect, useState} from 'react';
import {Link, NavLink, useLocation, useNavigate} from 'react-router-dom';
import {ArrowUpRight,CalendarDays,CalendarCheck,ChartColumn,Compass,GalleryHorizontal,Layers,LayoutDashboard,LogOut,Menu,MessagesSquare,Send,Settings,Star,Tags,Wallet,X,CircleHelp} from 'lucide-react';
import {storage} from '../../services/storageService';
import {useTranslation} from '../../i18n/LanguageContext';
import {BusinessTour} from './BusinessTour';
import './panel.css';

const links = [
  ['dashboard','Начало','Overview',LayoutDashboard],
  ['leads','Събития','Events',Compass],
  ['offers','Оферти','Offers',Send],
  ['bookings','Резервации','Bookings',CalendarCheck],
  ['calendar','Календар','Calendar',CalendarDays],
  ['messages','Съобщения','Messages',MessagesSquare],
  ['packages','Пакети','Packages',Layers],
  ['portfolio','Портфолио','Portfolio',GalleryHorizontal],
  ['promotions','Промоции','Promotions',Tags],
  ['reviews','Отзиви','Reviews',Star],
  ['analytics','Анализи','Analytics',ChartColumn],
  ['finances','Финанси','Finances',Wallet],
  ['settings','Настройки','Settings',Settings],
] as const;

export function BusinessLayout({children,activeTitle,actions}:{
  children:React.ReactNode;activeTitle?:string;activeSubtitle?:string;actions?:React.ReactNode
}) {
  const {isBg,toggleLanguage}=useTranslation();
  const navigate=useNavigate();
  const [open,setOpen]=useState(false);
  const biz=storage.getActiveBusiness();
  const location=useLocation();
  const section=location.pathname.split('/')[2]||'dashboard';
  const [tour,setTour]=useState(false);
  const sidebar=React.useRef<HTMLElement>(null);
  useEffect(()=>{
    if(section!=='dashboard')return;
    // Only the tab that just created this business gets an automatic introduction.
    if(sessionStorage.getItem('eventor:new-business')===biz.id){
      sessionStorage.removeItem('eventor:new-business');
      setTour(true);
    }
  },[section,biz.id]);
  const index=isBg?1:2;
  const title=links.find(([key])=>key===section)?.[index]||activeTitle;
  useEffect(()=>{
    const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false)};
    window.addEventListener('keydown',close);
    return ()=>window.removeEventListener('keydown',close);
  },[]);
  return <div className="vendor-panel">
    {open&&<button aria-label={isBg?'Затвори':'Close'} className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={()=>setOpen(false)}/>}
    <aside ref={sidebar} className={`${open||tour?'flex':'hidden'} lg:flex fixed lg:sticky top-0 left-0 z-50 h-dvh flex-col overflow-y-auto bg-[#102e34] text-white px-4 py-5 w-60`}>
      <div className="flex items-center justify-between mb-6 px-3">
        <Link to="/" className="text-2xl font-black tracking-tight">Event<span className="text-teal-300">or</span> <small className="text-xs font-medium text-teal-200">Business</small></Link>
        <button className="lg:hidden" aria-label={isBg?'Затвори':'Close'} onClick={()=>setOpen(false)}><X/></button>
      </div>
      <nav className="space-y-1">
        {links.map(([key,bg,en,Icon],i)=><React.Fragment key={key}>
          {[6,10].includes(i)&&<p className="pt-4 pb-1 px-3 text-xs text-teal-100/65">{i===6?(isBg?'Представяне':'Storefront'):(isBg?'Управление':'Management')}</p>}
          <NavLink data-tour={key} to={key==='messages'?'/messages':`/business/${key}`} onClick={()=>setOpen(false)}
            className={`flex gap-3 items-center py-2.5 px-3 rounded-xl text-sm font-medium ${key===section?'bg-teal-200 text-teal-950':'text-slate-200 hover:bg-white/10'}`}>
            <Icon size={18}/>{isBg?bg:en}
          </NavLink>
        </React.Fragment>)}
      </nav>
      <button className="mt-auto flex items-center gap-3 text-sm text-slate-200 px-3 pt-7" onClick={()=>{setOpen(false);setTour(true)}}><Compass size={18}/>{isBg?'Обиколка на панела':'Take a tour'}</button>
      <button className="flex items-center gap-3 text-sm text-slate-200 px-3 pt-5" onClick={()=>{storage.logout();navigate('/login')}}><LogOut size={18}/>{isBg?'Изход':'Sign out'}</button>
    </aside>
    {tour&&<BusinessTour sidebar={sidebar} onDismiss={()=>setTour(false)}/>}
    <div className="min-w-0">
      <div className="flex items-center gap-3 px-4 sm:px-8 h-17 bg-white border-b border-slate-200">
        <button aria-label={isBg?'Меню':'Menu'} className="lg:hidden" onClick={()=>setOpen(true)}><Menu/></button>
        {biz.logoImage&&<img className="size-9 rounded-full object-cover" src={biz.logoImage} alt=""/>}
        <Link to="/business/settings" className="min-w-0 mr-auto truncate font-semibold text-sm">{biz.name}</Link>
        <Link to="/how-it-works?profile=business" className="flex items-center gap-1 text-sm text-teal-800" aria-label={isBg?'Как работи':'How it works'}><CircleHelp size={18}/><span className="hidden md:inline">{isBg?'Как работи':'How it works'}</span></Link>
        <button className="text-xs font-bold p-2" onClick={toggleLanguage}>{isBg?'EN':'BG'}</button>
        <Link className="flex gap-1 items-center text-sm text-teal-800" to={biz.slug?`/business/${biz.slug}`:'/'} aria-label={isBg?'Профил':'Profile'}><span className="hidden sm:inline">{isBg?'Публичен профил':'Public profile'}</span><ArrowUpRight size={18}/></Link>
      </div>
      <div className="vendor-body max-w-[1320px] mx-auto p-4 sm:p-8">
        <div className="flex items-center flex-wrap justify-between gap-3 mb-6">
          <h1 className="font-bold text-3xl tracking-tight">{title}</h1>{actions}
        </div>
        {children}
      </div>
    </div>
  </div>
}
