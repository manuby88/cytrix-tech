const { paypal, json } = require('./_paypal');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'POST only' });
  try {
    const { orderID } = JSON.parse(event.body || '{}');
    if (!/^[A-Z0-9]+$/i.test(orderID || '')) return json(400, { error: 'Bad order id' });
    const res = await paypal('/v2/checkout/orders/' + orderID + '/capture');
    if (!res.ok) return json(res.status, { error: 'Capture failed', details: res.data });
    return json(200, { status: res.data.status, id: res.data.id });
  } catch (e) { return json(500, { error: e.message }); }
};
