import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ValidationError, createOrderService } from '../src/orders/service.mjs';

const validInput = {
  customer: { name: 'Ada Lovelace', email: 'ada@example.com', phone: '+1 555 0100' },
  items: [
    { sku: 'NOTEBOOK', quantity: 2, priceCents: 1250 },
    { sku: 'PEN', quantity: 3, priceCents: 275 },
  ],
};

test('creates an order and totals integer cents', () => {
  const orders = createOrderService();
  const order = orders.create(validInput);

  assert.match(order.id, /^ord_\d{4}$/);
  assert.equal(order.status, 'pending');
  assert.equal(order.totalCents, 3325);
  assert.equal(orders.get(order.id).totalCents, 3325);
});

test('returns a summary without private customer fields', () => {
  const orders = createOrderService();
  const order = orders.create(validInput);

  assert.deepEqual(order.customer, { name: 'Ada Lovelace' });
  assert.equal('email' in order.customer, false);
  assert.equal('phone' in order.customer, false);
});

test('rejects missing items, invalid quantities, and bad emails', () => {
  const orders = createOrderService();

  assert.throws(() => orders.create({ ...validInput, items: [] }), ValidationError);
  assert.throws(
    () => orders.create({ ...validInput, items: [{ sku: 'PEN', quantity: 0, priceCents: 100 }] }),
    ValidationError,
  );
  assert.throws(
    () => orders.create({ ...validInput, customer: { name: 'Ada', email: 'not-an-email' } }),
    ValidationError,
  );
});
