import {check, identifier, keyFor} from './payment.js';
import {dayInSofia} from './planning.js';

const text = (value,max=120) => typeof value==='string' ? value.trim().slice(0,max) : '';
const validDate = date => typeof date==='string' && /^\d{4}-\d\d-\d\d$/.test(date) &&
  Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date;
const types = ['Wedding','Birthday','Corporate Event','Corporate','Party','Baptism','Anniversary','Conference','Other'];

// Never copy entire customer documents to the business directory.
export function listing(source,id,data,createdAt) {
  if (!data?.customerId || !validDate(data.date)) return null;
  const event = source==='events';
  if (event ? data.acceptOffers!==true : data.generated || !['Published','Offers Received'].includes(data.status)) return null;
  // Never publish a malformed private destination to the shared feed.
  if (!event && data.targetBusinessId !== undefined &&
      (typeof data.targetBusinessId!=='string'||!/^[-A-Za-z0-9_]{1,128}$/.test(data.targetBusinessId))) return null;
  const services = event ? data.serviceIds : [data.categoryName];
  return {
    source,sourceId:id,createdAt,date:data.date,city:text(data.city || data.location,80),
    eventType:types.includes(data.eventType)?data.eventType:'Other',
    guestCount:Number.isSafeInteger(data.guestCount)?data.guestCount:0,
    services:Array.isArray(services)?services.map(v=>text(v)).filter(Boolean).slice(0,80):[],
    targetBusinessId:event?'':data.targetBusinessId || '',
    description:event?'':text(data.requirements,1800),
    budgetMax:!event && Number.isFinite(data.budgetMax)?data.budgetMax:0,
  };
}

export async function publishListing(db,source,id) {
  const original=db.collection(source).doc(id);
  const ref=db.collection('opportunities').doc(keyFor(source,id));
  await db.runTransaction(async tx=>{
    // Re-read to make duplicate and out-of-order triggers harmless.
    const snapshot=await tx.get(original);
    const row=listing(source,id,snapshot.data(),snapshot.createTime?.toDate().toISOString());
    if(row) tx.set(ref,row);
    else tx.delete(ref);
  });
}

export function proposalFields(input,date,today) {
  const {price,durationHours,validUntil}=input;
  check(Number.isFinite(price)&&price>0&&price<=100000&&Math.round(price*100)/100===price);
  check(Number.isFinite(durationHours)&&durationHours>0&&durationHours<=720);
  check(validDate(validUntil)&&validUntil>=today&&validUntil<=date);
  const description=text(input.description,2000);
  const includedServices=Array.isArray(input.includedServices)?input.includedServices.map(s=>text(s,241)).filter(Boolean):[];
  check(includedServices.length<=30&&includedServices.every(s=>s.length<=240));
  const paymentTerms=text(input.paymentTerms,500);
  check(description && includedServices.length && paymentTerms);
  return {price,durationHours,validUntil,description,includedServices,paymentTerms,extras:text(input.extras,500)};
}

export async function submitProposal(db,tx,user,input) {
  const businessId=identifier(input.businessId);
  const opportunityId=identifier(input.opportunityId);
  const business=(await tx.get(db.doc(`businesses/${businessId}`))).data();
  check(business?.organizationId===user.uid,403);
  const row=(await tx.get(db.doc(`opportunities/${opportunityId}`))).data();
  check(row && ['events','requests'].includes(row.source));
  const original=db.collection(row.source).doc(identifier(row.sourceId));
  const data=(await tx.get(original)).data();
  const current=listing(row.source,row.sourceId,data,row.createdAt);
  check(current && current.date===input.date && data.customerId!==user.uid);
  check(current.targetBusinessId===row.targetBusinessId && current.city===row.city &&
    current.guestCount===row.guestCount && current.description===row.description &&
    current.eventType===row.eventType && JSON.stringify(current.services)===JSON.stringify(row.services));
  check(!current.targetBusinessId || current.targetBusinessId===businessId,403);
  const now=new Date();
  const fields=proposalFields(input,current.date,dayInSofia(now));
  check(!business.blockedDates?.includes(current.date));
  const slot=(await tx.get(db.doc(`availability/${keyFor(businessId,current.date)}`))).data();
  check(!slot || (slot.state==='HELD' && slot.until<=now.getTime()));
  const generated=row.source==='events';
  const category=generated?business.categoryName:data.categoryName;
  check(typeof category==='string' && category.trim());
  // Providers in one category compete on one request. Other categories stay open.
  const requestId=generated?`auto-${keyFor(row.sourceId,business.categoryId || category)}`:row.sourceId;
  const request=db.doc(`requests/${requestId}`);
  const previous=generated?(await tx.get(request)).data():data;
  check(!previous || (previous.customerId===data.customerId && ['Published','Offers Received'].includes(previous.status)));
  // Changing the storefront category must not allow a second offer on the same listing.
  const id=`offer-${keyFor(opportunityId,businessId)}`;
  const offer=db.doc(`offers/${id}`);
  check(!(await tx.get(offer)).exists);
  const createdAt=now.toISOString();
  const eventTitle=text(generated?data.title:data.eventTitle)||current.eventType;
  const common={eventTitle,eventType:current.eventType,city:current.city,date:current.date,guestCount:current.guestCount};
  const updates={status:'Offers Received',offersCount:(Number(previous?.offersCount)||0)+1};
  if(generated) {
    tx.set(request,{...common,...updates,id:requestId,eventId:row.sourceId,generated:true,customerId:data.customerId,
      customerName:'',customerEmail:'',categoryName:category,requirements:'',budgetMin:0,budgetMax:0,
      createdAt:previous?.createdAt || createdAt});
  } else tx.update(request,updates);
  tx.create(offer,{...fields,id,requestId,opportunityId,businessId,createdAt,status:'Pending',
    requestEventTitle:generated?current.eventType:eventTitle,requestCity:current.city,requestDate:current.date,requestCategory:category,
    businessName:business.name,businessSlug:business.slug || businessId,businessLogo:business.logoImage || '',
    businessRating:business.rating || 0,businessReviewCount:business.reviewCount || 0,
    businessVerified:!!business.verified,responseTimeMin:business.responseTimeMin || 0});
  const notice=db.collection('notifications').doc();
  tx.create(notice,{id:notice.id,userId:data.customerId,title:`${business.name} · €${fields.price}`,
    message:eventTitle,type:'offer',link:'/customer/offers',createdAt,read:false});
  return {id};
}
