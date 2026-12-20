import assert from 'node:assert/strict';

const businessUser = {
  id: 'qa-owner',
  role: 'BUSINESS_OWNER',
  name: 'QA Studio Owner',
  email: 'owner@example.com',
  avatar: 'https://ui-avatars.com/api/?name=QA+Owner',
};
const customerUser = {
  id: 'cust-qa',
  role: 'CUSTOMER',
  name: 'Мария Иванова',
  email: 'maria@example.com',
  avatar: 'https://ui-avatars.com/api/?name=Maria+Ivanova',
};
const ownedBusiness = {
  id: 'biz-qa',
  organizationId: 'qa-owner',
  name: 'QA Studio',
  slug: 'qa-studio',
  categoryId: 'cat-photography',
  categoryName: 'Фотография',
  city: 'София',
};
const otherBusiness = {
  id: 'biz-other',
  organizationId: 'other-owner',
  name: 'Other Studio',
  slug: 'other-studio',
  categoryId: 'cat-photography',
  categoryName: 'Фотография',
  city: 'София',
};
const message = (id, conversationId, senderId, senderName, senderRole, content) => ({
  id,
  conversationId,
  senderId,
  senderName,
  senderAvatar: '',
  senderRole,
  content,
  timestamp: '10:00',
  read: true,
});
const ownConversation = {
  id: 'conv-qa',
  customerId: 'cust-qa',
  customerName: 'Мария Иванова',
  businessId: 'biz-qa',
  businessName: 'QA Studio',
  businessLogo: '',
  eventTitle: 'Сватба в София',
  eventDate: '2099-06-15',
  categoryName: 'Фотография',
  lastMessage: 'Готови ли сме за сватбата?',
  lastTimestamp: '10:00',
  unreadCount: 0,
  messages: [
    message('m1', 'conv-qa', 'cust-qa', 'Мария Иванова', 'CUSTOMER', 'Готови ли сме за сватбата?'),
  ],
};
const otherConversation = {
  ...ownConversation,
  id: 'conv-other',
  customerId: 'cust-other',
  customerName: 'Друг Клиент',
  businessId: 'biz-other',
  businessName: 'Other Studio',
  lastMessage: 'Тайно съобщение за друга фирма',
};

async function switchAccount(page, user, path) {
  await page.evaluate(
    ({ user, path }) => {
      localStorage.setItem('ep_current_user', JSON.stringify(user));
      sessionStorage.setItem('ep_session_user', JSON.stringify(user));
      history.pushState({}, '', path);
      dispatchEvent(new PopStateEvent('popstate'));
    },
    { user, path }
  );
}

export default async function checkBusinessMessages(page) {
  assert.equal(new URL(page.url()).hostname, '127.0.0.1');

  // Block cloud Firestore listeners and protect fixtures from in-flight sync writes.
  await page.route(/firestore\.googleapis\.com/, (route) => route.abort());
  await page.evaluate(
    ({ businessUser, ownedBusiness, otherBusiness, ownConversation, otherConversation }) => {
      const originalSetItem = Storage.prototype.setItem;
      const seedKeys = ['ep_businesses', 'ep_conversations', 'ep_notifications', 'ep_current_user', 'ep_session_user'];
      const seed = (key, value) => originalSetItem.call(localStorage, key, value);
      seed('eventor_language', 'bg');
      seed('ep_current_user', JSON.stringify(businessUser));
      originalSetItem.call(sessionStorage, 'ep_session_user', JSON.stringify(businessUser));
      seed('ep_businesses', JSON.stringify([ownedBusiness, otherBusiness]));
      seed('ep_conversations', JSON.stringify([ownConversation, otherConversation]));
      seed('ep_notifications', JSON.stringify([]));
      seed('ep_purged_demo_v5', 'true');
      Storage.prototype.setItem = function (key, value) {
        if (seedKeys.includes(key)) return;
        return originalSetItem.call(this, key, value);
      };
    },
    { businessUser, ownedBusiness, otherBusiness, ownConversation, otherConversation }
  );

  // Preserve seeded businesses while the app boots; cloud listeners otherwise replace them.
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'ep_businesses') return;
      return originalSetItem.call(this, key, value);
    };
  });
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });

  try {
    await page.locator('.vendor-panel').waitFor({ timeout: 120000 });
  } catch (error) {
    const debug = await page
      .evaluate(() => ({
        url: location.href,
        user: localStorage.getItem('ep_current_user'),
        businesses: localStorage.getItem('ep_businesses'),
        htmlLength: document.body.innerHTML.length,
      }))
      .catch(() => ({}));
    throw new Error(`${error.message} | debug=${JSON.stringify(debug)}`);
  }
  await page.locator('.vendor-body h1').waitFor();
  await page.waitForFunction(() => !location.pathname.includes('dashboard'));

  assert.equal(await page.locator('.vendor-body h1').innerText(), 'Съобщения');
  assert.equal(await page.locator('header').count(), 0, 'Public navbar must be hidden');
  assert.equal(await page.locator('.vendor-panel aside a[href="/business/messages"]').getAttribute('aria-current'), 'page');

  assert.equal(await page.getByText('Друг Клиент').count(), 0, 'Other business conversation must not be shown');
  try {
    await page.getByText('Мария Иванова').first().waitFor({ timeout: 15000 });
  } catch (error) {
    const debug = await page.evaluate(() => ({
      body: document.body.innerText.slice(0, 2000),
      businesses: localStorage.getItem('ep_businesses'),
      conversations: localStorage.getItem('ep_conversations'),
      user: localStorage.getItem('ep_current_user'),
    }));
    throw new Error(`${error.message} | debug=${JSON.stringify(debug)}`);
  }
  await page.getByText('Готови ли сме за сватбата?').last().waitFor();
  assert.equal(await page.locator('.vendor-body a[href="/business/bookings"]').count(), 1);

  const input = page.locator('.vendor-body input[placeholder="Напишете съобщение..."]');
  await input.fill('Тестово съобщение от бизнеса');
  await page.locator('.vendor-body form button[type="submit"]').click();
  await page.getByText('Тестово съобщение от бизнеса').first().waitFor();

  const customerNotification = await page.evaluate(() => JSON.parse(localStorage.getItem('ep_notifications') || '[]')[0]);
  assert.equal(customerNotification.link, '/messages');

  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
    false,
    'Business messages must not overflow on mobile'
  );
  await page.screenshot({ path: 'C:/Users/GyooDev/AppData/Local/Temp/opencode/business-messages-mobile.png' });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: 'C:/Users/GyooDev/AppData/Local/Temp/opencode/business-messages-desktop.png' });

  // English/Bulgarian toggle stays inside the panel and translates the inbox.
  await page.locator('.vendor-panel').getByRole('button', { name: 'EN', exact: true }).click();
  await page.getByRole('heading', { level: 1, name: 'Messages', exact: true }).waitFor();
  assert.equal(await page.locator('.vendor-body input[placeholder="Type a message..."]').count(), 1);
  assert.equal(await page.locator('.vendor-panel aside a[href="/business/messages"]').innerText(), 'Messages');
  await page.locator('.vendor-panel').getByRole('button', { name: 'BG', exact: true }).click();
  await page.getByRole('heading', { level: 1, name: 'Съобщения', exact: true }).waitFor();

  // A business account opening the customer alias is redirected into the panel.
  await page.evaluate(() => {
    history.pushState({}, '', '/messages');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await page.waitForURL(/\/business\/messages$/);
  await page.locator('.vendor-panel').waitFor();

  // The customer inbox remains outside the business panel and notifies the business route.
  await switchAccount(page, customerUser, '/messages');
  await page.locator('.ep-panel-heading').waitFor({ timeout: 60000 });
  assert.equal(await page.locator('.vendor-panel').count(), 0);
  assert.match(await page.locator('.ep-panel-heading').innerText(), /Чат с Изпълнители и Клиенти/);
  await page.getByText('QA Studio').first().waitFor();

  const customerInput = page.locator('input[placeholder="Напишете съобщение..."]');
  await customerInput.fill('Отговор от клиента');
  await customerInput.locator('xpath=ancestor::form').locator('button[type="submit"]').click();
  await page.getByText('Отговор от клиента').first().waitFor();
  const businessNotification = await page.evaluate(() => JSON.parse(localStorage.getItem('ep_notifications') || '[]')[0]);
  assert.equal(businessNotification.link, '/business/messages');

  return {
    success: true,
    checked: [
      'protected /business/messages inside BusinessLayout',
      'public navbar hidden',
      'business conversation scoping',
      'business bookings link',
      'message send and notification routes',
      'old /messages redirect for business accounts',
      'customer inbox preserved',
      'mobile overflow check',
      'BG/EN toggle',
    ],
  };
}
