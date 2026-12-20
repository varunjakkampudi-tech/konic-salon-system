// Pure booking / opening-hours logic. All salon times are Asia/Kolkata.
export const OPEN_MIN = 8 * 60; // 8:00 AM
export const CLOSE_MIN = 21 * 60; // 9:00 PM
export const LAST_START_MIN = 20 * 60 + 30; // last start 8:30 PM, inside hours

export function istParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t).value;
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

export function isOpenAt(minutes) {
  return minutes >= OPEN_MIN && minutes < CLOSE_MIN;
}

export function openStatusText(now = new Date()) {
  return isOpenAt(istParts(now).minutes)
    ? '● Open now · Closes 9 PM'
    : '○ Closed now · Opens 8 AM';
}

export function timeToMinutes(time) {
  const m = /^(\d{2}):(\d{2})$/.exec(time || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

// Returns { ok, errors: {field: message} }. Date and time are required;
// a date cannot be in the past (IST), and a start time must
// fall between opening and the 8:30 PM last start, not in the past today.
export function validateBooking({ name, service, date, time }, now = new Date()) {
  const errors = {};
  if (!(name || '').trim()) errors.name = 'Please add your name.';
  if (!service) errors.service = 'Please choose a service.';
  const ist = istParts(now);
  if (!date) errors.date = 'Please choose a preferred date.';
  if (!time) errors.time = 'Please choose a preferred time.';
  const parsedDate = date ? new Date(`${date}T00:00:00Z`) : null;
  if (date && (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date)) {
    errors.date = 'Please choose a valid preferred date.';
  } else if (date && date < ist.date) errors.date = 'Please choose today or a future date.';
  if (time) {
    const mins = timeToMinutes(time);
    if (mins === null || mins < OPEN_MIN || mins > LAST_START_MIN) {
      errors.time = 'Please choose a start time between 8:00 AM and 8:30 PM.';
    } else if (date === ist.date && mins <= ist.minutes) {
      errors.time = 'That time has passed today. Please choose a later time.';
    }
  }
  return { ok: Object.keys(errors).length === 0, errors };
}

export function bookingMessage({ name, service, date, time, message }) {
  const lines = [`Hello KONIC, I am ${name.trim()}.`, `I would like to request an appointment enquiry for: ${service}.`];
  if (date) lines.push(`Preferred date: ${date}`);
  if (time) lines.push(`Preferred time: ${time}`);
  if ((message || '').trim()) lines.push(message.trim());
  lines.push('Please let me know if this time is available.');
  return lines.join('\n');
}

export function whatsappUrl(text) {
  return 'https://wa.me/919030221444?text=' + encodeURIComponent(text);
}
