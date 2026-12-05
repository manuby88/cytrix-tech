// Creates a PayPal order. The PRICE comes from config.js on the server,
// never from the browser, so customers cannot change what they pay.
const CFG = require('../../config.js');
const { paypal, json } = require('./_paypal');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST only' });
  try {
    const { item, name, email } = JSON.parse(event.body || '{}');
    const it = CFG.items[item];
    if (!it) return json(400, { error: 'Unknown item' });
    const res = await paypal('/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: item,
        description: ('CYTRIX – ' + it.name).slice(0, 127),
        custom_id: String(email || '').slice(0, 127),
        amount: { currency_code: CFG.currency, value: it.price.toFixed(2) }
      }]
    });
    if (!res.ok) return json(res.status, { error: 'PayPal could not create the order', details: res.data });
    return json(200, { id: res.data.id });
  } catch (e) { return json(500, { error: e.message }); }
};
