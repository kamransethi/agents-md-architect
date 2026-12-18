// Order rules: validation, integer-cent totals, and the public summary shape.
// This is the only layer allowed to import src/store/ directly.

import { createStore } from '../store/memory.mjs';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

function requireString(value, field) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new ValidationError(`${field} is required`);
  }
  return value.trim();
}

function parseItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError('items must contain at least one item');
  }
  return items.map((item, index) => {
    const sku = requireString(item?.sku, `items[${index}].sku`);
    const quantity = item?.quantity;
    const priceCents = item?.priceCents;
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new ValidationError(`items[${index}].quantity must be a positive integer`);
    }
    if (!Number.isInteger(priceCents) || priceCents < 0) {
      throw new ValidationError(`items[${index}].priceCents must be a non-negative integer`);
    }
    return { sku, quantity, priceCents };
  });
}

function validateCustomer(customer) {
  const name = requireString(customer?.name, 'customer.name');
  const email = requireString(customer?.email, 'customer.email');
  if (!EMAIL_PATTERN.test(email)) {
    throw new ValidationError('customer.email is not a valid email address');
  }
  return { name, email };
}

function summarize(order) {
  return {
    id: order.id,
    status: order.status,
    totalCents: order.totalCents,
    customer: { name: order.customer.name },
    items: order.items.map(({ sku, quantity, priceCents }) => ({ sku, quantity, priceCents })),
  };
}

export function createOrderService({ store = createStore() } = {}) {
  return {
    create(input) {
      const customer = validateCustomer(input?.customer);
      const items = parseItems(input?.items);
      const totalCents = items.reduce((total, item) => total + item.quantity * item.priceCents, 0);
      const order = store.save({
        id: store.nextId(),
        status: 'pending',
        customer,
        items,
        totalCents,
      });
      return summarize(order);
    },
    get(id) {
      const order = store.get(id);
      return order ? summarize(order) : null;
    },
  };
}
