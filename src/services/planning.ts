import type { Business, CustomerEvent } from '../types';

const aliases:Record<string,string> = {
  'локация':'venues',venue:'venues','кетъринг':'catering','фотография':'photography',
  'dj и музика':'music','music & dj':'music','djs & music':'music',
  'декорация и торта':'decor','decoration & cake':'decor','decor & flowers':'decor','cakes & desserts':'decor',
  'софия':'sofia','пловдив':'plovdiv','варна':'varna','бургас':'burgas',
};
function normalize(name:string){
  const key=(name||'').trim().toLowerCase();
  return aliases[key]||key;
}

export function recommendations(event:CustomerEvent, businesses:Business[], busy:Set<string>) {
  const city = normalize(event.city || event.location || '');
  return businesses.flatMap(b=>{
    if (busy.has(b.id) || b.blockedDates?.includes(event.date)) return [];
    const packages = (b.packages || []).filter(p=>!p.maxGuests || p.maxGuests>=event.guestCount);
    if (b.packages?.length && !packages.length) return [];
    const allocation = event.budgets?.find(item=>normalize(item.category)===normalize(b.categoryName));
    const limit = allocation ? allocation.allocated-allocation.spent : event.budget;
    const eligible = packages.filter(p=>p.price<=limit || !event.budget && !allocation);
    if (packages.length && !eligible.length) return [];
    const match = eligible.sort((a,b)=>Number(!!b.maxGuests)-Number(!!a.maxGuests) || a.price-b.price)[0];
    const price = match?.price ?? b.startingPrice;
    if ((event.budget || allocation) && price>limit) return [];
    const local = !!city && normalize(b.city)===city;
    const score = (local?40:0)+(match?.maxGuests?20:0)+(allocation?10:0)+(b.verified?6:0)+b.rating;
    return [{b,price,score,capacity:match?.maxGuests,local,packageName:match?.name}];
  }).sort((a,b)=>b.score-a.score || a.price-b.price).slice(0,3);
}

export function guestTotals(guests:{status:string;count:number}[], rate:number) {
  const confirmed = guests.reduce((n,g)=>n+(g.status==='yes'?g.count:0),0);
  return {confirmed,catering:Math.round(confirmed*rate*100)/100};
}
