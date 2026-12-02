/**
 * Fire-and-forget record that someone tapped "Send Order on WhatsApp".
 * Sends only product ids and quantities (no names, addresses or gift notes) so the shop
 * has a basic order-intent funnel even though checkout happens in WhatsApp.
 */
export function logOrderIntent(items: { product: { id: string }; quantity: number }[]): void {
  try {
    const payload = JSON.stringify({
      items: items.map((line) => ({ id: line.product.id, quantity: line.quantity })),
    });
    const url = '/api/order-intent';
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      navigator.sendBeacon(url, new Blob([payload], { type: 'application/json' }));
    } else {
      void fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      });
    }
  } catch {
    // Never block the order on analytics.
  }
}
