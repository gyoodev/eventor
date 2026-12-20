import {Link} from 'react-router-dom';
import {useTranslation} from '../../i18n/LanguageContext';
import type {useMarket} from './useMarket';

export function MarketNotice({market,directOnly=false}:{market:ReturnType<typeof useMarket>;directOnly?:boolean}){
  const {isBg:bg}=useTranslation();
  const {shared,direct,sent,signedOut,retry}=market;
  if(signedOut)return <p role="alert" className="vp-card text-sm">
    {bg?'Сесията е прекъсната. ':'Session expired. '}
    <Link to="/login" className="underline">{bg?'Влезте отново':'Sign in again'}</Link>
  </p>;
  const problems=[
    [!directOnly&&shared.error,bg?'общи събития':'shared events'],
    [direct.error,bg?'директни запитвания':'direct inquiries'],
    [sent.error,bg?'изпратени оферти':'sent offers'],
  ].filter(([error])=>error);
  if(!problems.length)return null;
  const denied=problems.some(([code])=>code==='permission-denied');
  return <div role="alert" className="flex flex-wrap gap-3 justify-between items-center p-4 text-sm rounded-xl bg-amber-50 text-amber-950">
    <span>{denied?(bg?'Няма достъп до':'Access denied for'):(bg?'Неуспешно зареждане на':'Could not load')}: {problems.map(([,label])=>label).join(', ')}.</span>
    <button className="underline font-semibold" onClick={retry}>{bg?'Опитай отново':'Retry'}</button>
  </div>
}
