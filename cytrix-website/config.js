/* ==========================================================
   CYTRIX – PRICES & PAYPAL SETTINGS  (the only file to edit)
   ----------------------------------------------------------
   • price      → USD price shown on the site AND charged by the server
   • paypal.clientId → your PayPal REST app "Client ID" (public, safe here)
   • paypal.env      → 'sandbox' for testing, 'live' for real money
   • paypal.useServer→ false: quick mode (PayPal + cards, works on any host)
                       true : secure mode (Netlify functions validate the
                              price on the server) + Google Pay enabled.
                       See README.md → "Online payments".
   ========================================================== */
const CYTRIX_PAY = {
  currency: 'USD',
  paypal: { clientId: '', env: 'sandbox', useServer: false },
  items: {
    web:     { type: 'Service',  name: 'Web Development',          price: 399  },
    graphic: { type: 'Service',  name: 'Graphic Design',           price: 149  },
    uiux:    { type: 'Service',  name: 'UI/UX Design',             price: 249  },
    it:      { type: 'Service',  name: 'IT Support & Networking',  price: 79   },
    sw_bms:  { type: 'Software', name: 'Private Business Management System', price: 1499 },
    sw_pos:  { type: 'Software', name: 'POS & Inventory System',   price: 999  },
    sw_crm:  { type: 'Software', name: 'Private CRM Platform',     price: 899  },
    sw_book: { type: 'Software', name: 'Booking & Scheduling System', price: 699 },
    sw_app:  { type: 'Software', name: 'Custom Mobile App',        price: 1999 },
    sw_auto: { type: 'Software', name: 'Automation & API Integration', price: 599 }
  }
};
if (typeof module !== 'undefined' && module.exports) module.exports = CYTRIX_PAY; else window.CYTRIX_PAY = CYTRIX_PAY;
