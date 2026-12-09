import test from 'node:test';
import assert from 'node:assert/strict';
import booking from '../js/booking-logic.js';

test('calculateNights computes positive night spans and rejects inverted/equal dates', () => {
  assert.equal(booking.calculateNights('2026-12-10', '2026-12-12'), 2);
  assert.equal(booking.calculateNights('2026-12-10', '2026-12-10'), 0);
  assert.equal(booking.calculateNights('2026-12-12', '2026-12-10'), 0);
  assert.equal(booking.calculateNights('', '2026-12-12'), 0);
});

test('calculateStayEstimate computes deluxe room subtotal, 12% GST, and extra guest fees', () => {
  const est = booking.calculateStayEstimate({
    roomId: 'deluxe',
    checkIn: '2026-12-10',
    checkOut: '2026-12-12',
    guests: 2,
    rooms: 1,
  });
  assert.equal(est.valid, true);
  assert.equal(est.nights, 2);
  assert.equal(est.subtotal, 5200);
  assert.equal(est.tax, 624);
  assert.equal(est.total, 5824);

  const extra = booking.calculateStayEstimate({
    roomId: 'deluxe',
    checkIn: '2026-12-10',
    checkOut: '2026-12-11',
    guests: 3,
    rooms: 1,
  });
  assert.equal(extra.extraGuests, 1);
  assert.equal(extra.subtotal, 3500);
});

test('calculateEventEstimate enforces minimum guests and calculates 18% GST', () => {
  const est = booking.calculateEventEstimate({
    packageId: 'celebration_party',
    guestCount: 10,
  });
  assert.equal(est.guestCount, 25);
  assert.equal(est.subtotal, 36250);
  assert.equal(est.tax, 6525);
  assert.equal(est.total, 42775);
});

test('validateBookingInput enforces required name, phone, and valid dates', () => {
  const invalid = booking.validateBookingInput({
    inquiryType: 'stay',
    name: '',
    phone: '123',
    checkIn: '2026-12-10',
    checkOut: '2026-12-09',
  });
  assert.equal(invalid.valid, false);
  assert.equal(invalid.errors.length, 3);

  const valid = booking.validateBookingInput({
    inquiryType: 'stay',
    name: 'Aarav Sharma',
    phone: '+91 91160 11274',
    checkIn: '2026-12-10',
    checkOut: '2026-12-12',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.errors.length, 0);
});

test('buildWhatsAppUrl targets Hotel LN Courtyard phone number with encoded summary', () => {
  const url = booking.buildWhatsAppUrl({
    inquiryType: 'stay',
    roomName: 'Deluxe Room (Double / Twin)',
    checkIn: '2026-12-10',
    checkOut: '2026-12-12',
    nights: 2,
    guests: 2,
    estimateTotal: 5824,
    name: 'Priya Singh',
    phone: '9829012345',
  });
  assert.ok(url.startsWith('https://wa.me/919116011274?text='));
  const decoded = decodeURIComponent(url.split('text=')[1]);
  assert.match(decoded, /Deluxe Room \(Double \/ Twin\)/);
  assert.match(decoded, /2026-12-10 to 2026-12-12/);
  assert.match(decoded, /Priya Singh/);
});

test('filterItemsByCategory filters correctly', () => {
  const items = [
    { id: 1, category: 'rooms' },
    { id: 2, category: 'rooftop' },
    { id: 3, category: 'rooms' },
  ];
  assert.equal(booking.filterItemsByCategory(items, 'all').length, 3);
  assert.equal(booking.filterItemsByCategory(items, 'rooms').length, 2);
  assert.equal(booking.filterItemsByCategory(items, 'rooftop').length, 1);
});
