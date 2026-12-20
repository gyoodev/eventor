// Run with browser-automation's browser.mjs against the local Vite development server.
import assert from 'node:assert/strict';

const businessUser = {
  id: 'qa',
  role: 'BUSINESS_OWNER',
  name: 'QA Studio Owner',
  email: 'qa@example.com',
  avatar: 'https://ui-avatars.com/api/?name=QA+Owner',
};
const business = {
  id: 'biz-qa',
  organizationId: 'qa',
  name: 'GES-Photography',
  slug: 'ges-photography',
  categoryId: 'photography',
  categoryName: 'Фотография',
  city: 'София',
  rating: 0,
  reviewCount: 0,
};

export default async function checkPanel(page) {
  assert.equal(new URL(page.url()).hostname, '127.0.0.1');
  await page.route(/firestore\.googleapis\.com/, (route) => route.abort());
  await page.route(/\/src\/components\/business\/useMarket\.ts/, async route => {
    const response = await route.fetch({maxRetries:3});
    const body = (await response.text())
      .replace(/import \{[^;\n]*\} from "[^"]*firebase_auth[^"]*";/, `
        const onIdTokenChanged=(_,cb)=>{cb({uid:'qa'});return ()=>{}};
      `)
      .replace(/import \{[^;\n]*\} from "[^"]*firebase_firestore[^"]*";/, `
        let attempts=0;
        const collection=()=>0, where=(field,op,id)=>[field,id],query=(_,w)=>w;
        const onSnapshot=([field,id],success,failure)=>{
          if(field==='targetBusinessId' && id === '' && ++attempts===1){
            failure({code:'permission-denied'});
          }else{
            const event={id:id?'direct-lead':'shared-lead',source:'events',city:'Sofia',
              services:['cat-photography'],guestCount:50,date:'2099-06-15',
              eventType:id?'Birthday':'Wedding',targetBusinessId:id,createdAt:'2026-12-20'};
            const rows=field==='businessId'?[{createdAt:'2026-12-20',opportunityId:'another'}]:[event];
            success({docs:rows.map(data=>({id:'doc-'+id,data:()=>data}))});
          }
          return ()=>{};
        };
      `);
    await route.fulfill({response,body});
  });

  await page.evaluate(({ businessUser, business }) => {
    const originalSetItem = Storage.prototype.setItem;
    const seed = (key, value) => originalSetItem.call(localStorage, key, value);
    seed('eventor_language', 'bg');
    seed('ep_current_user', JSON.stringify(businessUser));
    originalSetItem.call(sessionStorage, 'ep_session_user', JSON.stringify(businessUser));
    seed('ep_businesses', JSON.stringify([business]));
    seed('ep_bookings', JSON.stringify([{id:'b',businessId:'biz-qa',eventTitle:'QA booking',eventDate:'2099-06-18',status:'CONFIRMED'}]));
    seed('ep_offers', JSON.stringify([]));
  }, { businessUser, business });
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'ep_businesses') return;
      return originalSetItem.call(this, key, value);
    };
  });
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });

  await page.locator('.vendor-body').waitFor({ timeout: 120000 });
  const cards = page.locator('.vendor-body a.vp-card strong');
  await page.locator('.vendor-body article').first().waitFor({ timeout: 60000 });
  assert.deepEqual(await cards.allTextContents(), ['1', '1', '1']);
  await page.locator('.vendor-body [role=alert] button').click();
  await page.locator('.vendor-body article').nth(1).waitFor({ timeout: 60000 });
  assert.deepEqual(await cards.allTextContents(), ['2', '1', '1']);

  // Shared wedding lead (service ID catalog) matches a legacy "photography" business category.
  await page.locator('.vendor-body a[href="/business/leads?tab=all"]').first().click();
  await page.waitForURL(/\/business\/leads/);
  await page.locator('.vendor-body article').nth(1).waitFor({ timeout: 60000 });
  assert.equal(await page.locator('.vendor-body article').count(), 2);
  await page.locator('.vendor-body article button.vp-action').first().click();
  await page.locator('dialog[open]').waitFor({ timeout: 15000 });
  await page.keyboard.press('Escape');
  await page.locator('dialog[open]').waitFor({ state: 'detached', timeout: 15000 }).catch(() => {});

  return 'Leads visibility, category matching, partial failure/retry and offer modal passed';
}
