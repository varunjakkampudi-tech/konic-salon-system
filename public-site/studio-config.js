// Site settings only. Do not put credentials, appointments, or customer data here.
globalThis.KONIC_STUDIO = {
  ownerApproved: false,
  whatsappNumber: null, // E.164 digits including country code, without "+".
  menuUpdatedOn: null, // Approved rate card update date in YYYY-MM-DD.
  menu: [], // e.g. { id: 'cut', name: 'Haircut', description: '...', pricePaise: 50000, priceKind: 'exact', durationMinutes: 40 }
  // Use priceKind: 'from' where the listed amount is a starting price; duration is optional.
  hours: [], // e.g. { days: 'Monday–Saturday', window: '10:00 AM–7:00 PM IST' }
};
