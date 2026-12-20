// Run with browser-automation's browser.mjs against the local Vite development server.
import assert from 'node:assert/strict';

export default async function checkPanel(page) {
  assert.equal(new URL(page.url()).hostname, '127.0.0.1');
  await page.route(/\/src\/components\/business\/useMarket.ts/, async route => {
    const response = await route.fetch({maxRetries:3});
    const body = (await response.text())
      .replace(/import \{[^;\n]*\} from "[^"]*firebase_auth[^"]*";/, `
        const onIdTokenChanged=(_,cb)=>{cb({uid:'qa'});return ()=>{}};
      `)
      .replace(/import \{[^;\n]*\} from "[^"]*firebase_firestore[^"]*";/, `
        let attempts=0;
        const collection=()=>0, where=(field,op,id)=>[field,id],query=(_,w)=>w;
        const onSnapshot=([field,id],success,failure)=>{
          if(field==='targetBusinessId' && id && ++attempts===1){
            failure({code:'permission-denied'});
          }else{
            const event={source:'events',city:'Sofia',services:['cat-photography'],guestCount:50,
              date:'2099-06-15',eventType:id?'Birthday':'Wedding',targetBusinessId:id,createdAt:'2026'};
            const rows=field==='businessId'?[{createdAt:'2026',opportunityId:'another'}]:[event];
            success({docs:rows.map(data=>({id:'doc-'+id,data:()=>data}))});
          }
          return ()=>{};
        };
      `);
    await route.fulfill({response,body:body+`
      storage.getCurrentUser=()=>({id:'qa',role:'BUSINESS_OWNER',name:'QA',email:'qa@example.com'});
      storage.getBusinesses=()=>[{id:'biz-qa',name:'QA Studio',categoryId:'cat-photography',categoryName:'Фотография',organizationId:'qa'}];
      storage.getBookings=()=>[{id:'b',businessId:'biz-qa',eventTitle:'QA booking',eventDate:'2099-06-18',status:'CONFIRMED'}];
    `});
  });
  await page.evaluate(()=>{
    localStorage.setItem('ep_current_user',JSON.stringify({id:'qa',role:'BUSINESS_OWNER',email:'qa@example.com'}));
    localStorage.setItem('ep_businesses',JSON.stringify([{id:'biz-qa',organizationId:'qa',name:'QA Studio'}]));
    history.pushState({},'','/business/dashboard');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  const cards=page.locator('.vendor-body a.vp-card strong');
  await page.locator('.vendor-body article').first().waitFor({timeout:60000});
  assert.deepEqual(await cards.allTextContents(),['1','1','1']);
  await page.locator('.vendor-body [role=alert] button').click();
  await page.locator('.vendor-body article').nth(1).waitFor();
  assert.deepEqual(await cards.allTextContents(),['2','1','1']);
  assert.equal(await page.locator('.vendor-body [role=alert]').count(),0);
  return 'Partial results and retry passed';
}
