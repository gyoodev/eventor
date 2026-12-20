import assert from 'node:assert/strict';
import checkPanel from './business-panel-qa.mjs';

export default async function checkTour(page){
  await checkPanel(page);
  const modal=page.locator('dialog[open]');
  assert.equal(await modal.count(),0);
  // Simulate the handoff immediately after successful profile creation.
  await page.evaluate(()=>{
    sessionStorage.setItem('eventor:new-business','biz-qa');
    history.pushState({},'','/business');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await modal.waitFor();
  await page.waitForFunction(()=>!sessionStorage.getItem('eventor:new-business'));
  const next=modal.locator('.vp-action');
  await next.click();
  await modal.getByRole('button',{name:'Назад'}).click();
  assert.match(await modal.innerText(),/Стъпка 1/);
  await page.setViewportSize({width:375,height:667});
  for(let i=1;i<=8;i++){
    assert.match(await modal.innerText(),new RegExp(`Стъпка ${i} / 8`));
    await page.waitForFunction(()=>{
      const [spot,panel]=[...document.querySelector('dialog[open]').children].map(el=>el.getBoundingClientRect());
      return spot.top>=0 && spot.bottom<=innerHeight && panel.right<=innerWidth &&
        panel.bottom<=innerHeight && (spot.bottom<panel.top||spot.top>panel.bottom);
    },null,{timeout:4000});
    await next.click();
  }
  await modal.waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Меню',exact:true}).click();
  await page.getByRole('button',{name:'Обиколка на панела'}).click();
  await modal.getByRole('button',{name:'Пропусни'}).click();
  await page.setViewportSize({width:1280,height:800});
  await page.getByRole('button',{name:'EN',exact:true}).click();
  await page.getByRole('button',{name:'Take a tour'}).click();
  await page.keyboard.press('Escape');
  await modal.waitFor({state:'hidden'});
  await page.getByRole('button',{name:'Take a tour'}).click();
  for(let i=0;i<4;i++)await next.click();
  assert.match(await modal.innerText(),/Find customers/);
  return 'New profile, existing profile, replay, mobile, steps, finish, skip and Escape passed';
}
