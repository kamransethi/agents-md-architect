// In-memory order storage. No HTTP parsing or business rules live here.

export function createStore(seed = []) {
  const orders = new Map(seed.map((order) => [order.id, structuredClone(order)]));
  let nextId = seed.length + 1;

  return {
    nextId() {
      const id = `ord_${String(nextId).padStart(4, '0')}`;
      nextId += 1;
      return id;
    },
    save(order) {
      orders.set(order.id, structuredClone(order));
      return structuredClone(order);
    },
    get(id) {
      const order = orders.get(id);
      return order ? structuredClone(order) : null;
    },
    list() {
      return [...orders.values()].map((order) => structuredClone(order));
    },
  };
}
