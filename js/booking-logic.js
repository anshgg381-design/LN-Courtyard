/**
 * Hotel LN Courtyard — Pure Booking, Tariff, Filter & Validation Logic
 * Decoupled from DOM so it runs identically in browser and node:test unit tests.
 */

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (typeof window !== 'undefined') {
    window.LNBooking = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const HOTEL_PHONE_E164 = '919116011274';
  const HOTEL_PHONE_DISPLAY = '091160 11274';

  const ROOM_CATALOG = {
    deluxe: {
      id: 'deluxe',
      name: 'Deluxe Room (Double / Twin)',
      ratePerNight: 2600,
      maxGuests: 2,
      sizeSqFt: 264,
      breakfastIncluded: true,
    },
    executive: {
      id: 'executive',
      name: 'Super Deluxe Club Room',
      ratePerNight: 3400,
      maxGuests: 3,
      sizeSqFt: 290,
      breakfastIncluded: true,
    },
    suite: {
      id: 'suite',
      name: 'LN Courtyard Suite',
      ratePerNight: 4800,
      maxGuests: 4,
      sizeSqFt: 380,
      breakfastIncluded: true,
    },
  };

  const EVENT_PACKAGES = {
    rooftop_dinner: {
      id: 'rooftop_dinner',
      name: 'Rooftop Private Dinner & Bar',
      pricePerGuest: 1150,
      minGuests: 15,
    },
    celebration_party: {
      id: 'celebration_party',
      name: 'Terrace Birthday / Anniversary Party',
      pricePerGuest: 1450,
      minGuests: 25,
    },
    wedding_corporate: {
      id: 'wedding_corporate',
      name: 'Wedding Group & Corporate Gathering',
      pricePerGuest: 1750,
      minGuests: 40,
    },
  };

  /**
   * Calculate whole nights between two ISO date strings (YYYY-MM-DD).
   * Returns 0 if dates are invalid or check-out is not strictly after check-in.
   */
  function calculateNights(checkInStr, checkOutStr) {
    if (!checkInStr || !checkOutStr) return 0;
    const inDate = new Date(checkInStr + 'T00:00:00Z');
    const outDate = new Date(checkOutStr + 'T00:00:00Z');
    if (Number.isNaN(inDate.getTime()) || Number.isNaN(outDate.getTime())) {
      return 0;
    }
    const diffMs = outDate.getTime() - inDate.getTime();
    const nights = Math.round(diffMs / 86400000);
    return nights > 0 ? nights : 0;
  }

  /**
   * Compute transparent stay tariff estimate in INR including applicable Indian hotel GST (12%).
   */
  function calculateStayEstimate({ roomId, checkIn, checkOut, guests = 2, rooms = 1 }) {
    const room = ROOM_CATALOG[roomId] || ROOM_CATALOG.deluxe;
    const nights = calculateNights(checkIn, checkOut);
    const safeRooms = Math.max(1, Math.min(10, Number(rooms) || 1));
    const safeGuests = Math.max(1, Math.min(20, Number(guests) || 1));

    if (nights <= 0) {
      return {
        valid: false,
        room,
        nights: 0,
        rooms: safeRooms,
        guests: safeGuests,
        subtotal: 0,
        tax: 0,
        total: 0,
      };
    }

    const extraGuestThreshold = room.maxGuests * safeRooms;
    const extraGuests = Math.max(0, safeGuests - extraGuestThreshold);
    const extraGuestFee = extraGuests * 900 * nights;
    const baseSubtotal = room.ratePerNight * safeRooms * nights + extraGuestFee;
    const gstRate = room.ratePerNight >= 7500 ? 0.18 : 0.12;
    const tax = Math.round(baseSubtotal * gstRate);
    const total = baseSubtotal + tax;

    return {
      valid: true,
      room,
      nights,
      rooms: safeRooms,
      guests: safeGuests,
      extraGuests,
      subtotal: baseSubtotal,
      tax,
      gstPercent: Math.round(gstRate * 100),
      total,
    };
  }

  /**
   * Compute group/event package estimate in INR.
   */
  function calculateEventEstimate({ packageId, guestCount }) {
    const pkg = EVENT_PACKAGES[packageId] || EVENT_PACKAGES.rooftop_dinner;
    const safeGuests = Math.max(pkg.minGuests, Number(guestCount) || pkg.minGuests);
    const subtotal = safeGuests * pkg.pricePerGuest;
    const tax = Math.round(subtotal * 0.18);
    return {
      package: pkg,
      guestCount: safeGuests,
      subtotal,
      tax,
      total: subtotal + tax,
    };
  }

  /**
   * Validate a booking or inquiry payload strictly — never bypass missing required inputs.
   */
  function validateBookingInput(input) {
    const errors = [];
    const name = (input.name || '').trim();
    const phone = (input.phone || '').replace(/[\s\-()]/g, '');
    const inquiryType = input.inquiryType || 'stay';

    if (name.length < 2) {
      errors.push('Please enter your full name (at least 2 characters).');
    }

    if (!/^\+?\d{10,13}$/.test(phone)) {
      errors.push('Please enter a valid 10-digit phone or WhatsApp number.');
    }

    if (inquiryType === 'stay') {
      const nights = calculateNights(input.checkIn, input.checkOut);
      if (nights <= 0) {
        errors.push('Check-out date must be at least 1 night after check-in.');
      }
      if (nights > 30) {
        errors.push('For stays longer than 30 nights, please select Corporate / Group Stay or call us directly.');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Format INR currency cleanly (e.g. ₹3,808).
   */
  function formatINR(amount) {
    const n = Math.round(Number(amount) || 0);
    return '₹' + n.toLocaleString('en-IN');
  }

  /**
   * Build a clean prefilled WhatsApp booking URL for Hotel LN Courtyard (+91 91160 11274).
   */
  function buildWhatsAppUrl(details) {
    const lines = ['Hello Hotel LN Courtyard, Ajmer!'];
    if (details.inquiryType === 'dining') {
      lines.push('I would like to reserve a table at the Rooftop Restaurant & Bar.');
      if (details.date) lines.push('Date: ' + details.date);
      if (details.time) lines.push('Preferred Time: ' + details.time);
      if (details.guests) lines.push('Guests: ' + details.guests);
    } else if (details.inquiryType === 'event') {
      lines.push('I would like a quote for hosting a party / event.');
      if (details.packageName) lines.push('Package: ' + details.packageName);
      if (details.date) lines.push('Preferred Date: ' + details.date);
      if (details.guests) lines.push('Approx. Guests: ' + details.guests);
      if (details.estimateTotal) lines.push('Estimated Budget: ' + formatINR(details.estimateTotal));
    } else {
      lines.push('I would like to check room availability:');
      if (details.roomName) lines.push('Room: ' + details.roomName);
      if (details.checkIn && details.checkOut) {
        lines.push('Dates: ' + details.checkIn + ' to ' + details.checkOut + (details.nights ? ' (' + details.nights + ' nights)' : ''));
      }
      if (details.guests) lines.push('Guests: ' + details.guests);
      if (details.estimateTotal) lines.push('Estimated Total: ' + formatINR(details.estimateTotal));
    }

    if (details.name) lines.push('Name: ' + details.name.trim());
    if (details.phone) lines.push('Phone: ' + details.phone.trim());
    if (details.notes && details.notes.trim()) lines.push('Notes: ' + details.notes.trim());

    return 'https://wa.me/' + HOTEL_PHONE_E164 + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  /**
   * Filter gallery items by category ('all' returns all).
   */
  function filterItemsByCategory(items, category) {
    if (!Array.isArray(items)) return [];
    if (!category || category === 'all') return items;
    return items.filter(function (item) {
      return item.category === category;
    });
  }

  /**
   * Return default check-in (today) and check-out (tomorrow) ISO dates.
   */
  function getDefaultStayDates(baseDate) {
    const start = baseDate ? new Date(baseDate) : new Date();
    const next = new Date(start.getTime() + 86400000);
    const toISO = function (d) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    };
    return {
      checkIn: toISO(start),
      checkOut: toISO(next),
    };
  }

  return {
    HOTEL_PHONE_E164,
    HOTEL_PHONE_DISPLAY,
    ROOM_CATALOG,
    EVENT_PACKAGES,
    calculateNights,
    calculateStayEstimate,
    calculateEventEstimate,
    validateBookingInput,
    formatINR,
    buildWhatsAppUrl,
    filterItemsByCategory,
    getDefaultStayDates,
  };
});
