(() => {
  'use strict';

  const sampleMenu = [
    {
      id: 'cut',
      name: 'Haircut & styling',
      description: 'Fresh shape, everyday upkeep or a change of look.',
    },
    {
      id: 'colour',
      name: 'Hair colour',
      description: 'Discuss tone, upkeep and what suits your hair.',
    },
    { id: 'care', name: 'Hair care', description: 'Ask about options for your hair and routine.' },
  ];
  const blank = '';
  const safeText = (value) => (typeof value === 'string' && value.trim() ? value.trim() : blank);
  const positiveTotal = (value) => Number.isSafeInteger(value) && value > 0;
  const phonePattern = /^[1-9][0-9]{7,14}$/;
  const descriptor = (value) => Object.getOwnPropertyDescriptor(value ?? {}, 'ownerApproved');

  function bookingMenu(items) {
    if (!Array.isArray(items) || items.length === 0) return [];
    // Validate all raw IDs before mapping; an ambiguous or malformed catalogue is never partially displayed.
    const ids = Array.from(items, (item) => item?.id);
    if (
      ids.some((id) => typeof id !== 'string' || !/^[a-z][a-z0-9-]{0,29}$/.test(id)) ||
      new Set(ids).size !== ids.length
    )
      return [];
    const menu = [];
    for (const item of items) {
      const name = safeText(item.name);
      const priceKind = Object.hasOwn(item, 'priceKind') ? item.priceKind : 'exact';
      if (
        !name ||
        name.length > 90 ||
        (item.description != null && typeof item.description !== 'string') ||
        (priceKind !== 'from' && priceKind !== 'exact') ||
        (item.pricePaise != null && !positiveTotal(item.pricePaise)) ||
        (item.durationMinutes != null &&
          (!positiveTotal(item.durationMinutes) || item.durationMinutes > 720))
      )
        return [];
      menu.push({
        id: item.id,
        name,
        description: safeText(item.description),
        priceKind,
        pricePaise: item.pricePaise ?? null,
        durationMinutes: item.durationMinutes ?? null,
      });
    }
    return menu;
  }

  function settings(config) {
    const approved = descriptor(config)?.value === true;
    const phone = safeText(config?.whatsappNumber);
    const menu = approved ? bookingMenu(config?.menu) : [];
    const hours =
      approved && Array.isArray(config?.hours)
        ? config.hours.filter((item) => safeText(item?.days) && safeText(item?.window))
        : [];
    return {
      approved,
      phone: approved && phonePattern.test(phone) ? phone : blank,
      menu: menu.length ? menu : sampleMenu,
      hasConfirmedMenu: menu.length !== 0,
      hours,
      menuUpdated: approved ? displayDate(safeText(config?.menuUpdatedOn)) : blank,
    };
  }

  function todayInIndia(now = new Date()) {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      })
        .formatToParts(now)
        .map((x) => [x.type, x.value]),
    );
    return [parts.year, parts.month, parts.day].join('-');
  }

  function displayDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return blank;
    const date = new Date(value + 'T00:00:00.000Z');
    if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) return blank;
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'long',
      timeZone: 'UTC',
    }).format(date);
  }

  function displayTime(value) {
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return blank;
    const [hours, minutes] = value.split(':');
    return (
      (Number(hours) % 12 || 12) + ':' + minutes + (Number(hours) < 12 ? ' AM' : ' PM') + ' IST'
    );
  }

  function messageFor({ intent, service, date, time }) {
    const subject =
      intent === 'enquiry'
        ? 'I’d like to ask about your services and pricing'
        : 'I’d like to request a salon visit';
    let message = 'Hi KONIC Studio, ' + subject + '.';
    if (safeText(service)) message += '\nService: ' + safeText(service);
    const preferredDate = displayDate(date);
    if (preferredDate) message += '\nPreferred date: ' + preferredDate;
    const preferredTime = displayTime(time);
    if (preferredDate && preferredTime) message += '\nPreferred time: ' + preferredTime;
    return (
      message +
      '\nCould you confirm availability' +
      (intent === 'enquiry' ? ' and pricing' : '') +
      '?'
    );
  }

  function whatsappUrl(number, message) {
    if (typeof number !== 'string' || !phonePattern.test(number) || !safeText(message))
      return blank;
    const url = new URL('https://wa.me/' + number);
    url.search = '?text=' + encodeURIComponent(message);
    return url.href;
  }

  function launchBlockers(config) {
    const checked = settings(config);
    const blockers = [];
    if (!checked.approved) blockers.push('Owner-approved public settings');
    if (!checked.phone) blockers.push('Approved salon WhatsApp number');
    if (
      !checked.hasConfirmedMenu ||
      !checked.menuUpdated ||
      checked.menu.some((item) => item.pricePaise === null)
    ) {
      blockers.push('Approved service menu, prices and rate-card date');
    }
    if (!checked.hours.length) blockers.push('Approved opening hours');
    return blockers;
  }

  if (typeof module === 'object') {
    module.exports = {
      settings,
      todayInIndia,
      displayDate,
      displayTime,
      messageFor,
      whatsappUrl,
      launchBlockers,
    };
  }
  if (typeof document === 'undefined') return;

  const config = settings(globalThis.KONIC_STUDIO);
  const get = (id) => document.getElementById(id);
  const form = get('request-form');
  const intent = get('intent');
  const service = get('service');
  const date = get('preferred');
  const time = get('preferred-time');
  const preview = get('message');
  const box = get('message-box');
  const status = get('feedback');
  const openChat = get('open-chat');
  const bottom = document.querySelector('.whatsapp');
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });

  const element = (name, content, className) => {
    const el = document.createElement(name);
    if (content) el.textContent = content;
    if (className) el.className = className;
    return el;
  };

  if (config.hasConfirmedMenu) {
    get('menu-caption').textContent = 'Browse services, expected durations and listed prices.';
    const updated = get('menu-updated');
    if (config.menuUpdated) {
      updated.textContent = 'Rates updated ' + config.menuUpdated;
      updated.hidden = false;
    }
    const list = get('service-list');
    list.replaceChildren(
      ...config.menu.map((item) => {
        const row = element('li');
        const mark = element('span', '◒', 'service-mark');
        mark.setAttribute('aria-hidden', 'true');
        const content = element('div');
        content.append(
          element('h3', item.name),
          element(
            'p',
            [item.description, item.durationMinutes ? item.durationMinutes + ' min.' : blank]
              .filter(Boolean)
              .join(' '),
          ),
        );
        const price =
          item.pricePaise === null
            ? 'Price on request'
            : (item.priceKind === 'from' ? 'From ' : blank) +
              formatter.format(item.pricePaise / 100);
        row.append(mark, content, element('span', price, 'rate'));
        return row;
      }),
    );
  }
  service.replaceChildren(
    new Option('Not sure yet', blank),
    ...config.menu.map((item) => new Option(item.name, item.id)),
  );
  if (config.hours.length)
    get('hours').textContent = config.hours
      .map((item) => item.days + ': ' + item.window)
      .join(' · ');
  date.min = todayInIndia();
  date.addEventListener('focus', () => {
    date.min = todayInIndia();
  });

  function resetPreview() {
    box.hidden = true;
    preview.value = blank;
    openChat.removeAttribute('href');
    openChat.hidden = true;
    status.textContent = blank;
  }
  form.addEventListener('input', () => {
    date.setCustomValidity('');
    resetPreview();
  });

  for (const entry of document.querySelectorAll('[data-intent]')) {
    entry.addEventListener('click', () => {
      intent.value = entry.dataset.intent;
      resetPreview();
      requestAnimationFrame(() => intent.focus({ preventScroll: true }));
    });
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    date.min = todayInIndia();
    date.setCustomValidity(
      time.value && !date.value ? 'Choose a preferred date for this time.' : '',
    );
    if (!form.reportValidity()) return;
    const selected = config.menu.find((item) => item.id === service.value);
    const message = messageFor({
      intent: intent.value,
      service: selected?.name,
      date: date.value,
      time: time.value,
    });
    preview.value = message;
    box.hidden = false;
    const url = whatsappUrl(config.phone, message);
    if (url) {
      openChat.href = url;
      openChat.hidden = false;
      get('send-note').textContent =
        'WhatsApp opens with this draft. Nothing is sent until you choose to send it.';
    }
    status.textContent = 'Message preview ready. Nothing has been sent.';
    preview.focus({ preventScroll: true });
  });

  get('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.value);
      status.textContent = 'Message copied.';
    } catch {
      preview.focus();
      preview.select();
      status.textContent = 'Message selected. Use your device’s copy command.';
    }
  });

  if (config.phone) {
    bottom.href = whatsappUrl(config.phone, messageFor({ intent: 'enquiry' }));
    bottom.target = '_blank';
    bottom.rel = 'noopener noreferrer';
    bottom.removeAttribute('data-intent');
    get('bottom-label').textContent = 'Open WhatsApp';
    bottom.setAttribute('aria-label', 'Open WhatsApp (opens a new tab)');
  }
  get('composer-unavailable').hidden = true;
  get('request-fields').disabled = false;
})();
