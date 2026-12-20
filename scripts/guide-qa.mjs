import assert from 'node:assert/strict';
export default async page=>{
  await page.waitForSelector('#guide-topic',{timeout:90000})
  const first=await page.locator('#guide-topic').innerText()
  await page.locator('#guide-topic').evaluate(el=>Promise.all(el.closest('.page-enter').getAnimations().map(a=>a.finished)))
  await page.locator('a[href$="?profile=business"]').first().click()
  await page.locator('a[href*="profile=business&topic=offers"]').first().click()
  await page.getByText('Индивидуална оферта',{exact:true}).last().waitFor()
  await page.setViewportSize({width:390,height:844})
  const dropdown=page.locator('main nav select')
  await dropdown.selectOption('payments')
  await page.fill('article input[type=number]','1000')
  assert.match(await page.locator('article dl').innerText(),/220/)
  await page.evaluate(()=>localStorage.setItem('eventor_language','en'))
  await page.reload({timeout:120000})
  await page.waitForSelector('article dl',{timeout:90000})
  assert.equal(await page.locator('#guide-topic').innerText(),'Deposits & payments')
  for(const key of ['customer','business']){
    await page.locator(`a[href$="?profile=${key}"]`).first().click()
    const topics=await dropdown.locator('option').evaluateAll(opts=>opts.map(o=>o.value))
    for (const id of topics) {
      await dropdown.selectOption(id)
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,id)
    }
  }
  return {first,success:true}
}
