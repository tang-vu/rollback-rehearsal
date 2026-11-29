function empty() {
  return { orders: [], payments: [] };
}

function recordPayment(data, id, status, writer) {
  data.payments.push({ orderId: id, outcome: 'settled' });
  data.orders.push({ id, status, writer });
}

function legacyQueue(data) {
  return data.orders.filter(order => order.status === 'paid').map(order => order.id);
}

function mixedQueue(data) {
  return data.orders.filter(order => ['paid', 'captured'].includes(order.status)).map(order => order.id);
}

module.exports = {
  key: 'orders',
  criterion: 'Every paid order must appear in the warehouse queue.',
  prefix: 'ORD',
  empty,
  writers: {
    v1: (data, id) => recordPayment(data, id, 'paid', 'v1'),
    v2: (data, id) => recordPayment(data, id, 'captured', 'v2')
  },
  readers: { v1: legacyQueue, v2: mixedQueue, compatible: mixedQueue },
  expected: data => data.payments.filter(payment => payment.outcome === 'settled').map(payment => payment.orderId),
  records: data => data.orders
};
