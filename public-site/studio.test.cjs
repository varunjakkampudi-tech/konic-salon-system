'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const {
  settings,
  todayInIndia,
  displayDate,
  displayTime,
  messageFor,
  whatsappUrl,
  launchBlockers,
} = require('./studio.js');

test('unreviewed configuration cannot produce a phone link or publish its details', () => {
  const result = settings({
    whatsappNumber: '12025550142',
    menu: [{ id: 'cut', name: 'Cut' }],
    hours: [{ days: 'Every day', window: '10:00' }],
  });
  assert.equal(result.phone, '');
  assert.equal(result.hasConfirmedMenu, false);
  assert.equal(result.hours.length, 0);
  assert.equal(launchBlockers({}).length, 4);
});

test('approved rates preserve all unique renderable rows in order', () => {
  const config = {
    ownerApproved: true,
    whatsappNumber: '12025550142',
    menuUpdatedOn: '2026-12-10',
    menu: [
      {
        id: 'cut',
        name: 'Haircut & styling',
        pricePaise: 50000,
        priceKind: 'from',
        durationMinutes: 40,
      },
      { id: 'care', name: 'Hair care', pricePaise: 30000 },
    ],
    hours: [{ days: 'Monday–Saturday', window: '10:00 AM–7:00 PM IST' }],
  };
  const tested = settings(config);
  assert.deepEqual(
    tested.menu.map((item) => item.id),
    config.menu.map((item) => item.id),
  );
  assert.deepEqual(
    [tested.menu[0].pricePaise, tested.menu[0].priceKind, tested.menu[0].durationMinutes],
    [50000, 'from', 40],
  );
  assert.equal(tested.menu[1].priceKind, 'exact');
  assert.equal(tested.menu[1].durationMinutes, null);
  assert.deepEqual(launchBlockers(config), []);
});

test('an explicit unknown price kind, even on a valid row, blocks the complete rate card', () => {
  const valid = {
    id: 'cut',
    name: 'Cut with verified rate',
    pricePaise: 50000,
    priceKind: 'exact',
  };
  for (const priceKind of ['estimated', '', ' From ', null, undefined]) {
    const config = {
      ownerApproved: true,
      menuUpdatedOn: '2026-12-10',
      menu: [valid, { id: 'spa', name: 'Unverified pricing', pricePaise: 60000, priceKind }],
    };
    const checked = settings(config);
    assert.equal(checked.hasConfirmedMenu, false);
    assert.ok(!checked.menu.some((item) => item.name === valid.name || item.id === 'spa'));
    assert.ok(launchBlockers(config).includes('Approved service menu, prices and rate-card date'));
  }
});

test('duplicate raw IDs, padded IDs, sparse input and malformed data invalidate the entire menu', () => {
  const valid = {
    id: 'cut',
    name: 'Cut with verified rate',
    pricePaise: 50000,
    priceKind: 'exact',
  };
  const cases = [
    [valid, { id: 'cut' }],
    [{ id: 'cut' }, valid],
    [valid, { ...valid, id: ' cut ' }],
    [valid, { ...valid, id: 'b', name: ' ' }],
    [valid, { ...valid, id: 'b', pricePaise: -1 }],
    [valid, { ...valid, id: 'b', description: [] }],
    [valid, { ...valid, id: 'b', durationMinutes: 721 }],
    [valid, ...new Array(1)],
  ];
  for (const menu of cases) {
    const config = { ownerApproved: true, menuUpdatedOn: '2026-12-10', menu };
    assert.equal(settings(config).hasConfirmedMenu, false);
    assert.ok(launchBlockers(config).includes('Approved service menu, prices and rate-card date'));
  }
});

test('date respects the Indian business day and refuses invalid calendar dates', () => {
  assert.equal(todayInIndia(new Date('2026-12-10T18:29:59Z')), '2026-12-10');
  assert.equal(todayInIndia(new Date('2026-12-10T18:30:00Z')), '2026-12-11');
  assert.equal(displayDate('2026-02-31'), '');
  assert.match(displayDate('2028-02-29'), /29 February 2028/);
});

test('messages include only selected details and a correct, encoded WhatsApp destination', () => {
  const msg = messageFor({
    intent: 'visit',
    service: 'Haircut & styling',
    date: '2028-02-29',
    time: '18:05',
  });
  assert.match(msg, /Service: Haircut & styling/);
  assert.match(msg, /Preferred date: 29 February 2028/);
  assert.match(msg, /Preferred time: 6:05 PM IST/);
  assert.equal(displayTime('24:00'), '');
  assert.doesNotMatch(messageFor({ intent: 'enquiry', time: '09:00' }), /Preferred time/);
  assert.doesNotMatch(msg, /booking confirmed/i);
  const exact = whatsappUrl('12025550142', 'Hair & colour?\nYes');
  assert.equal(exact, 'https://wa.me/12025550142?text=Hair%20%26%20colour%3F%0AYes');
  assert.equal(whatsappUrl('https://other.invalid', 'Draft'), '');
  assert.equal(whatsappUrl('12025550142', '   '), '');
  assert.doesNotMatch(messageFor({ intent: 'enquiry' }), /Preferred date|Service:/);
});

test('the static composer has no HTTP submission path before app startup', () => {
  const { readFileSync } = require('node:fs');
  const html = readFileSync(require('node:path').join(__dirname, 'index.html'), 'utf8');
  const form = html.match(/<form\b[\s\S]*?<\/form>/)?.[0];
  assert.ok(form);
  assert.match(form, /<form\b[^>]*\bmethod="dialog"/);
  assert.match(form, /<fieldset\b[^>]*\bid="request-fields"[^>]*\bdisabled[\s>]/);
  assert.doesNotMatch(form, /\b(?:name|action|formaction|formmethod)\s*=/i);
});
