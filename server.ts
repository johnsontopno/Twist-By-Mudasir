import express from 'express';
import crypto from 'crypto';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  loadDb,
  saveDb,
  resetDb,
  findOrCreateCustomer,
  appendLedgerEntry,
  computeTier,
  normalizePhone,
  formatInr,
  restoreOrderStock,
  reverseCustomerPointsOnRefund,
  createDualRefundReceipt,
  pickAutoStudioImages,
  type ProductRow,
  type TransactionRow,
} from './server/db.ts';

const PORT = Number(process.env.PORT) || 3000;
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24;

const VALID_CHANNELS: ReadonlyArray<TransactionRow['channel']> = [
  'whatsapp_tab',
  'online_upi',
  'local_delivery',
  'in_store_pos',
];
const VALID_PAYMENT_METHODS = ['upi', 'card', 'cash', 'cod', 'tab_deferred'] as const;
const VALID_APPROVALS: ReadonlyArray<TransactionRow['owner_approval']> = [
  'waiting_thumb',
  'confirmed',
  'cancelled',
  'not_required',
];
const VALID_PAYMENTS: ReadonlyArray<TransactionRow['payment_status']> = [
  'unpaid',
  'paid_claimed',
  'paid_verified',
  'refund_initiated',
  'refunded',
];
const VALID_DELIVERIES: ReadonlyArray<TransactionRow['delivery_status']> = [
  'preparing',
  'dispatched',
  'out_for_delivery',
  'delivered',
  'undeliverable',
];
const VALID_GENDERS: ReadonlyArray<ProductRow['gender']> = ['women', 'men', 'unisex', 'boys', 'girls'];
const VALID_AGE_GROUPS: ReadonlyArray<ProductRow['age_group']> = ['toddler', 'kids', 'teens', 'adult'];
const VALID_AVAILABILITY: ReadonlyArray<NonNullable<ProductRow['availability_status']>> = [
  'available',
  'limited',
  'not_available',
];

const app = express();
app.use(express.json({ limit: '10mb' }));

// Return clean JSON error if a client sends malformed JSON
app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  return next(err);
});

// Active logged-in owner sessions (token -> expiration timestamp)
const activeOwnerTokens = new Map<string, number>();

function getBodyObject(req: express.Request): Record<string, unknown> {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? (req.body as Record<string, unknown>)
    : {};
}

function getBearerToken(req: express.Request): string {
  return String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
}

function isOwnerTokenValid(token: string): boolean {
  if (!token) return false;
  const expiresAt = activeOwnerTokens.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    activeOwnerTokens.delete(token);
    return false;
  }
  return true;
}

function requireOwnerAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = getBearerToken(req);
  if (!isOwnerTokenValid(token)) {
    return res.status(401).json({ error: 'Owner login required.' });
  }
  return next();
}

function safeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function safeImageUrl(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (
    (trimmed.startsWith('/') && !trimmed.startsWith('//')) ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return null;
}

// ============================================================================
// 1. OWNER LOGIN & LOGOUT
// ============================================================================
app.post('/api/owner/login', (req, res) => {
  const db = loadDb();
  const b = getBodyObject(req);
  const phoneInput = typeof b.phone === 'string' ? b.phone : '';
  const pinInput = typeof b.pin === 'string' || typeof b.pin === 'number' ? String(b.pin).trim() : '';
  const expectedPin = (process.env.OWNER_PIN || db.owner_pin || '2026').trim();

  const normalizedInputPhone = normalizePhone(phoneInput);
  if (
    !normalizedInputPhone ||
    !pinInput ||
    !safeEqualText(normalizedInputPhone, db.store_settings.admin_phone) ||
    !safeEqualText(pinInput, expectedPin)
  ) {
    return res.status(401).json({ error: 'Invalid owner WhatsApp number or PIN.' });
  }

  // Prune expired sessions before issuing a new token
  const now = Date.now();
  for (const [tok, exp] of activeOwnerTokens.entries()) {
    if (now > exp) activeOwnerTokens.delete(tok);
  }

  const token = crypto.randomBytes(24).toString('hex');
  activeOwnerTokens.set(token, now + TOKEN_TTL_MS);
  return res.json({
    ok: true,
    token,
    owner: { phone: db.store_settings.admin_phone, store_name: db.store_settings.store_name },
  });
});

app.get('/api/owner/session', (req, res) => {
  const token = getBearerToken(req);
  return res.json({ authenticated: isOwnerTokenValid(token) });
});

app.post('/api/owner/logout', (req, res) => {
  const token = getBearerToken(req);
  if (token) activeOwnerTokens.delete(token);
  return res.json({ ok: true });
});

// ============================================================================
// 2. PUBLIC CUSTOMER STOREFRONT (NO LOGIN NEEDED)
// ============================================================================
app.get('/api/catalog', (_req, res) => {
  const db = loadDb();
  const products = db.products
    .filter((p) => p.is_active === 1)
    .map((p) => ({
      ...p,
      variants: db.product_variants
        .filter((v) => v.product_id === p.id)
        .map((v) => ({ ...v, available_qty: Math.max(0, v.stock_on_hand - v.reserved_qty) })),
    }));
  return res.json({ store: db.store_settings, products });
});

app.get('/api/auto-image', (req, res) => {
  const gender = typeof req.query.gender === 'string' ? req.query.gender : 'women';
  const age_group = typeof req.query.age_group === 'string' ? req.query.age_group : 'adult';
  const category = typeof req.query.category === 'string' ? req.query.category : '';
  return res.json(pickAutoStudioImages({ gender, age_group, category }));
});

app.post('/api/orders', (req, res) => {
  const db = loadDb();
  const b = getBodyObject(req);

  const customer_name = typeof b.customer_name === 'string' ? b.customer_name.trim() : undefined;
  const customer_phone = typeof b.customer_phone === 'string' ? b.customer_phone.trim() : '';
  const channel = (typeof b.channel === 'string' ? b.channel : 'whatsapp_tab') as TransactionRow['channel'];
  const payment_method_raw = b.payment_method === undefined ? 'tab_deferred' : b.payment_method;
  const items = b.items;
  const delivery_address = typeof b.delivery_address === 'string' ? b.delivery_address.trim() || null : null;
  const customer_location = typeof b.customer_location === 'string' ? b.customer_location.trim() || null : null;
  const points_to_redeem = Number(b.points_to_redeem || 0);
  const sync_state: TransactionRow['sync_state'] =
    b.sync_state === 'pending_offline_sync' ? 'pending_offline_sync' : 'synced';

  if (!VALID_CHANNELS.includes(channel)) {
    return res.status(400).json({ error: 'Invalid order channel.' });
  }
  if (
    payment_method_raw !== null &&
    (typeof payment_method_raw !== 'string' ||
      !(VALID_PAYMENT_METHODS as ReadonlyArray<string>).includes(payment_method_raw))
  ) {
    return res.status(400).json({ error: 'Invalid payment method.' });
  }
  const payment_method = payment_method_raw as TransactionRow['payment_method'];

  const isPos = channel === 'in_store_pos';
  const hasOwnerAuth = isOwnerTokenValid(getBearerToken(req));
  if (isPos && !hasOwnerAuth) {
    return res.status(401).json({ error: 'Owner login required for in-store counter billing.' });
  }
  if (Number.isFinite(points_to_redeem) && points_to_redeem > 0 && !hasOwnerAuth) {
    return res.status(401).json({ error: 'Owner login required to redeem customer loyalty points.' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'At least one outfit is required.' });
  }

  let customer = null;
  if (customer_phone && customer_phone.replace(/\D/g, '').length >= 10) {
    customer = findOrCreateCustomer(db, customer_phone, customer_name);
  } else if (!isPos) {
    return res.status(400).json({ error: 'Valid 10-digit WhatsApp number is required.' });
  }

  // Aggregate quantities across duplicate lines so limits cannot be bypassed
  const variantQtyTotals = new Map<string, number>();
  const productQtyTotals = new Map<string, number>();

  let subtotalPaise = 0;
  let taxPaise = 0;
  const lineItems: Array<{
    variant_id: string;
    barcode_snapshot: string;
    product_title_snapshot: string;
    size_snapshot: string;
    qty: number;
    unit_price_paise: number;
    line_total_paise: number;
  }> = [];

  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== 'object') {
      return res.status(400).json({ error: 'Invalid item entry in order.' });
    }
    const item = rawItem as Record<string, unknown>;
    const rawQty = item.qty === undefined ? 1 : Number(item.qty);
    if (!Number.isFinite(rawQty) || rawQty < 1 || rawQty > 500) {
      return res.status(400).json({ error: 'Item quantity must be between 1 and 500.' });
    }
    const qty = Math.floor(rawQty);
    const variantId = typeof item.variant_id === 'string' ? item.variant_id.trim() : '';

    const variant = db.product_variants.find((v) => v.id === variantId);
    if (!variant) return res.status(404).json({ error: 'Selected size was not found.' });

    const product = db.products.find((p) => p.id === variant.product_id);
    if (!product || product.is_active !== 1) return res.status(404).json({ error: 'Product not found.' });
    if (product.availability_status === 'not_available') {
      return res.status(409).json({ error: `${product.name} is currently not available.` });
    }

    const totalProductQty = (productQtyTotals.get(product.id) || 0) + qty;
    productQtyTotals.set(product.id, totalProductQty);
    if (product.max_qty_per_order && product.max_qty_per_order > 0 && totalProductQty > product.max_qty_per_order) {
      return res
        .status(409)
        .json({ error: `Limited item: maximum ${product.max_qty_per_order} allowed per order for ${product.name}.` });
    }

    const totalVariantQty = (variantQtyTotals.get(variant.id) || 0) + qty;
    variantQtyTotals.set(variant.id, totalVariantQty);
    const available = variant.stock_on_hand - variant.reserved_qty;
    if (variant.is_available !== 1 || available < totalVariantQty) {
      return res
        .status(409)
        .json({ error: `Not enough stock for ${product.name} (${variant.size_label}). Available: ${Math.max(0, available)}` });
    }

    const lineTotal = product.selling_price_paise * qty;
    subtotalPaise += lineTotal;
    taxPaise += Math.round((lineTotal * product.tax_rate_bps) / 10000);
    lineItems.push({
      variant_id: variant.id,
      barcode_snapshot: variant.barcode,
      product_title_snapshot: product.name,
      size_snapshot: variant.size_label,
      qty,
      unit_price_paise: product.selling_price_paise,
      line_total_paise: lineTotal,
    });
  }

  let pointsRedeemed = 0;
  if (customer && Number.isFinite(points_to_redeem) && points_to_redeem > 0) {
    const maxPts = Math.floor((subtotalPaise + taxPaise) / 100);
    pointsRedeemed = Math.min(Math.floor(points_to_redeem), customer.points_balance, maxPts);
  }

  const totalPaise = Math.max(0, subtotalPaise + taxPaise - pointsRedeemed * 100);
  const txnId = `TXN-${db.next_txn_seq++}`;
  const waMsgId = isPos ? null : `wamid.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 7)}`;

  for (const snap of lineItems) {
    const variant = db.product_variants.find((v) => v.id === snap.variant_id);
    if (!variant) continue;
    if (isPos) variant.stock_on_hand = Math.max(0, variant.stock_on_hand - snap.qty);
    else variant.reserved_qty += snap.qty;
  }

  const txn: TransactionRow = {
    id: txnId,
    customer_id: customer?.id || null,
    channel,
    owner_approval: isPos ? 'not_required' : 'waiting_thumb',
    payment_status: isPos ? 'paid_verified' : 'unpaid',
    payment_method: isPos ? payment_method || 'upi' : payment_method,
    upi_txn_ref: isPos ? `POS${Date.now().toString().slice(-8)}` : null,
    subtotal_paise: subtotalPaise,
    tax_paise: taxPaise,
    points_redeemed: pointsRedeemed,
    total_paise: totalPaise,
    delivery_address,
    customer_location: customer_location || delivery_address || 'Local Pickup / Unspecified',
    delivery_status: isPos ? 'delivered' : 'preparing',
    delivery_eta: isPos ? 'Handed over in store' : 'Confirming ETA via WhatsApp',
    sync_state,
    wa_alert_msg_id: waMsgId,
    created_at: new Date().toISOString(),
  };

  db.transactions.unshift(txn);
  lineItems.forEach((snap, idx) => {
    db.transaction_items.unshift({ id: `titem_${txnId}_${idx + 1}`, transaction_id: txnId, ...snap });
  });

  if (customer) {
    if (pointsRedeemed > 0) {
      appendLedgerEntry(db, customer, txnId, 'redeem', -pointsRedeemed, isPos ? 'pos_instant_redeem' : 'web_checkout_redeem');
    }
    if (isPos) {
      customer.lifetime_spend_paise += totalPaise;
      customer.loyalty_tier = computeTier(customer.lifetime_spend_paise);
      const earned = Math.floor(totalPaise / 10000);
      if (earned > 0) appendLedgerEntry(db, customer, txnId, 'earn', earned, '1_pt_per_100_inr');
    }
  }

  if (!isPos && waMsgId && customer) {
    const summary = lineItems.map((s) => `${s.product_title_snapshot} (${s.size_snapshot}) ×${s.qty}`).join(', ');
    const loc = txn.customer_location ? ` · Location: ${txn.customer_location}` : '';
    db.whatsapp_messages.push({
      id: `wa_${Date.now().toString(36)}`,
      wa_message_id: waMsgId,
      direction: 'inbound',
      sender_phone: customer.whatsapp_phone,
      customer_phone: customer.whatsapp_phone,
      command_parsed: 'CUSTOMER_ORDER_INQUIRY',
      body_text: `New order ${txnId} from ${customer.full_name}: ${summary}${loc} — Total ${formatInr(totalPaise)}.`,
      related_txn_id: txnId,
      created_at: new Date().toISOString(),
    });
  }

  saveDb(db);
  return res.status(201).json({ transaction: txn, customer, items: lineItems });
});

// ============================================================================
// 3. OWNER ORDERS, DELIVERY TRACKING & REFUND RECEIPTS
// ============================================================================
app.get('/api/owner/dashboard', requireOwnerAuth, (_req, res) => {
  const db = loadDb();
  const orders = db.transactions.map((t) => ({
    ...t,
    customer: db.customers.find((c) => c.id === t.customer_id) || null,
    items: db.transaction_items.filter((i) => i.transaction_id === t.id),
    refund_receipt: db.refund_receipts.find((r) => r.transaction_id === t.id) || null,
  }));
  return res.json({
    orders,
    customers: db.customers,
    whatsapp_messages: db.whatsapp_messages,
    refund_receipts: db.refund_receipts,
    store: db.store_settings,
  });
});

app.post('/api/owner/orders/:id/update', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const txn = db.transactions.find((t) => t.id === req.params.id);
  if (!txn) return res.status(404).json({ error: 'Order not found.' });

  const b = getBodyObject(req);
  const payment_status = b.payment_status as TransactionRow['payment_status'] | undefined;
  const delivery_status = b.delivery_status as TransactionRow['delivery_status'] | undefined;
  const delivery_eta = b.delivery_eta;
  const owner_approval = b.owner_approval as TransactionRow['owner_approval'] | undefined;
  const notify_whatsapp = Boolean(b.notify_whatsapp);

  if (owner_approval !== undefined && (typeof owner_approval !== 'string' || !VALID_APPROVALS.includes(owner_approval))) {
    return res.status(400).json({ error: 'Invalid owner approval value.' });
  }
  if (payment_status !== undefined && (typeof payment_status !== 'string' || !VALID_PAYMENTS.includes(payment_status))) {
    return res.status(400).json({ error: 'Invalid payment status value.' });
  }
  if (delivery_status !== undefined && (typeof delivery_status !== 'string' || !VALID_DELIVERIES.includes(delivery_status))) {
    return res.status(400).json({ error: 'Invalid delivery status value.' });
  }
  if (delivery_eta !== undefined && typeof delivery_eta !== 'string') {
    return res.status(400).json({ error: 'Delivery ETA must be text.' });
  }

  if (owner_approval && owner_approval !== txn.owner_approval) {
    const items = db.transaction_items.filter((i) => i.transaction_id === txn.id);
    for (const item of items) {
      const v = db.product_variants.find((vr) => vr.id === item.variant_id);
      if (!v) continue;
      if (owner_approval === 'confirmed' && txn.owner_approval === 'waiting_thumb') {
        v.reserved_qty = Math.max(0, v.reserved_qty - item.qty);
        v.stock_on_hand = Math.max(0, v.stock_on_hand - item.qty);
      } else if (owner_approval === 'cancelled' && txn.owner_approval === 'waiting_thumb') {
        v.reserved_qty = Math.max(0, v.reserved_qty - item.qty);
      } else if (owner_approval === 'cancelled' && txn.owner_approval === 'confirmed') {
        v.stock_on_hand += item.qty;
      }
    }
    txn.owner_approval = owner_approval;
    if (owner_approval === 'cancelled') txn.is_public_hidden = true;
  }

  if (payment_status) {
    const wasPaid = txn.payment_status === 'paid_verified';
    txn.payment_status = payment_status;
    if (!wasPaid && payment_status === 'paid_verified' && txn.customer_id) {
      const cust = db.customers.find((c) => c.id === txn.customer_id);
      const alreadyAwarded = db.point_ledger.some(
        (l) => l.transaction_id === txn.id && l.entry_type === 'earn'
      );
      if (cust && !alreadyAwarded) {
        cust.lifetime_spend_paise += txn.total_paise;
        cust.loyalty_tier = computeTier(cust.lifetime_spend_paise);
        const earned = Math.floor(txn.total_paise / 10000);
        if (earned > 0) appendLedgerEntry(db, cust, txn.id, 'earn', earned, '1_pt_per_100_inr');
      }
    }
  }

  if (delivery_status) txn.delivery_status = delivery_status;
  if (typeof delivery_eta === 'string') txn.delivery_eta = delivery_eta.trim();

  const customer = db.customers.find((c) => c.id === txn.customer_id);
  if (notify_whatsapp && customer) {
    const items = db.transaction_items
      .filter((i) => i.transaction_id === txn.id)
      .map((i) => `${i.product_title_snapshot} (${i.size_snapshot})`)
      .join(', ');
    db.whatsapp_messages.push({
      id: `wa_out_${Date.now().toString(36)}`,
      wa_message_id: `wamid.out.${Date.now().toString(36)}`,
      direction: 'outbound',
      sender_phone: db.store_settings.admin_phone,
      customer_phone: customer.whatsapp_phone,
      command_parsed: 'DELIVERY_ETA_UPDATE',
      body_text: `Hi ${customer.full_name}, update for ${txn.id} (${items}): Status is "${txn.delivery_status.replace(/_/g, ' ')}" for ${txn.customer_location || 'your address'}. ETA: ${txn.delivery_eta || 'Shortly'}.`,
      related_txn_id: txn.id,
      created_at: new Date().toISOString(),
    });
  }

  saveDb(db);
  return res.json({ ok: true, transaction: txn });
});

app.post('/api/owner/orders/:id/undeliverable-refund', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const txn = db.transactions.find((t) => t.id === req.params.id);
  if (!txn) return res.status(404).json({ error: 'Order not found.' });
  if (txn.delivery_status === 'delivered') {
    return res.status(409).json({ error: 'Product has already been handed over / delivered to the customer.' });
  }

  const existing = db.refund_receipts.find((r) => r.transaction_id === txn.id);
  if (existing) {
    txn.owner_approval = 'cancelled';
    txn.is_public_hidden = true;
    saveDb(db);
    return res.json({ ok: true, transaction: txn, receipt: existing });
  }

  const b = getBodyObject(req);
  const customer = db.customers.find((c) => c.id === txn.customer_id) || null;
  const items = txn.owner_approval === 'cancelled'
    ? db.transaction_items.filter((i) => i.transaction_id === txn.id)
    : restoreOrderStock(db, txn);

  const hadPaid = txn.payment_status === 'paid_verified' || txn.payment_status === 'paid_claimed';
  const refundAmountPaise = hadPaid ? txn.total_paise : 0;

  reverseCustomerPointsOnRefund(db, customer, txn, 'undeliverable_refund_reversal');
  txn.delivery_status = 'undeliverable';
  txn.owner_approval = 'cancelled';
  txn.is_public_hidden = true;
  txn.cancellation_source = 'owner_undeliverable';
  txn.delivery_eta = 'Delivery not possible in this location';
  if (hadPaid) txn.payment_status = 'refund_initiated';

  const locationText = txn.customer_location || txn.delivery_address || 'Customer Location';
  const reasonInput = typeof b.reason === 'string' ? b.reason.trim() : '';
  const reason = reasonInput || `Delivery is currently not serviceable in ${locationText}. Product has not been handed over.`;
  const receipt = createDualRefundReceipt({ db, txn, customer, items, reason, refundAmountPaise, refundSla: 'Within 24 hours' });

  if (customer) {
    db.whatsapp_messages.push({
      id: `wa_ref_${Date.now().toString(36)}`,
      wa_message_id: `wamid.ref.${Date.now().toString(36)}`,
      direction: 'outbound',
      sender_phone: db.store_settings.admin_phone,
      customer_phone: customer.whatsapp_phone,
      command_parsed: 'UNDELIVERABLE_REFUND_NOTICE',
      body_text: [
        `Dear ${customer.full_name},`,
        `Update regarding Order ${txn.id} (${items.map((i) => `${i.product_title_snapshot} (${i.size_snapshot})`).join(', ')}):`,
        `We regret to inform you that delivery is not possible in your location (${locationText}), and the product has not been handed over.`,
        hadPaid ? `Your full payment of ${formatInr(refundAmountPaise)} will be refunded within 24 hours to your original payment method.` : `No payment has been charged for this cancelled order.`,
        `Official Refund Receipt No: ${receipt.receipt_number}`,
      ].join('\n'),
      related_txn_id: txn.id,
      created_at: new Date().toISOString(),
    });
  }

  saveDb(db);
  return res.json({ ok: true, transaction: txn, receipt });
});

app.post('/api/owner/orders/:id/customer-cancel', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const txn = db.transactions.find((t) => t.id === req.params.id);
  if (!txn) return res.status(404).json({ error: 'Order not found.' });
  if (['dispatched', 'out_for_delivery', 'delivered'].includes(txn.delivery_status)) {
    return res.status(409).json({ error: 'Cancellations must be requested before the order is dispatched.' });
  }

  const existing = db.refund_receipts.find((r) => r.transaction_id === txn.id);
  if (existing) {
    txn.owner_approval = 'cancelled';
    txn.is_public_hidden = true;
    saveDb(db);
    return res.json({ ok: true, transaction: txn, receipt: existing });
  }

  const b = getBodyObject(req);
  const verifiedRef = typeof b.verified_payment_ref === 'string' ? b.verified_payment_ref.trim() : '';
  const customer = db.customers.find((c) => c.id === txn.customer_id) || null;
  const items = txn.owner_approval === 'cancelled'
    ? db.transaction_items.filter((i) => i.transaction_id === txn.id)
    : restoreOrderStock(db, txn);
  if (verifiedRef) txn.upi_txn_ref = verifiedRef;

  const hadPaid = txn.payment_status === 'paid_verified' || txn.payment_status === 'paid_claimed' || Boolean(verifiedRef);
  const refundAmountPaise = hadPaid ? txn.total_paise : 0;

  reverseCustomerPointsOnRefund(db, customer, txn, 'customer_cancellation_reversal');
  txn.owner_approval = 'cancelled';
  txn.is_public_hidden = true;
  txn.cancellation_source = 'customer_whatsapp_request';
  txn.delivery_eta = 'Cancelled upon verified WhatsApp request';
  if (hadPaid) txn.payment_status = 'refund_initiated';

  const receipt = createDualRefundReceipt({
    db,
    txn,
    customer,
    items,
    reason: `Customer requested cancellation via WhatsApp with verified proof of purchase${txn.upi_txn_ref ? ` (Ref: ${txn.upi_txn_ref})` : ''} prior to dispatch. Order removed from public/active status.`,
    refundAmountPaise,
    refundSla: 'Within 24 hours (to 5–7 business days max via bank/UPI)',
  });

  if (customer) {
    db.whatsapp_messages.push({
      id: `wa_can_${Date.now().toString(36)}`,
      wa_message_id: `wamid.can.${Date.now().toString(36)}`,
      direction: 'outbound',
      sender_phone: db.store_settings.admin_phone,
      customer_phone: customer.whatsapp_phone,
      command_parsed: 'CUSTOMER_CANCELLATION_VERIFIED',
      body_text: [
        `Hi ${customer.full_name},`,
        `Your cancellation request for Order ${txn.id} has been verified and processed.`,
        hadPaid ? `Your refund of ${formatInr(refundAmountPaise)} has been initiated (24 hours to 5–7 business days).` : `No payment was captured for this order.`,
        `Cancellation & Refund Receipt No: ${receipt.receipt_number}`,
      ].join('\n'),
      related_txn_id: txn.id,
      created_at: new Date().toISOString(),
    });
  }

  saveDb(db);
  return res.json({ ok: true, transaction: txn, receipt });
});

app.post('/api/owner/refunds/:id/settle', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const receipt = db.refund_receipts.find((r) => r.id === req.params.id);
  if (!receipt) return res.status(404).json({ error: 'Refund receipt not found.' });
  receipt.refund_status = 'settled';
  const txn = db.transactions.find((t) => t.id === receipt.transaction_id);
  if (txn) txn.payment_status = 'refunded';
  saveDb(db);
  return res.json({ ok: true, receipt, transaction: txn });
});

// ============================================================================
// 4. EASY SHOP SETTINGS & PRODUCT MANAGEMENT
// ============================================================================
app.post('/api/owner/store-status', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const b = getBodyObject(req);

  if (b.owner_pin !== undefined) {
    const newPin = typeof b.owner_pin === 'string' ? b.owner_pin.trim() : '';
    if (newPin.length < 4 || newPin.length > 16) {
      return res.status(400).json({ error: 'Owner PIN must be between 4 and 16 characters.' });
    }
    db.owner_pin = newPin;
  }

  if (b.hero_picture !== undefined) {
    const safeHero = safeImageUrl(b.hero_picture);
    if (safeHero === null) {
      return res.status(400).json({ error: 'Please provide a valid hero image URL or uploaded photo.' });
    }
    if (safeHero) db.store_settings.hero_picture = safeHero;
  }

  if (typeof b.is_open === 'boolean') db.store_settings.is_open = b.is_open;
  if (typeof b.status_note === 'string') db.store_settings.status_note = b.status_note.trim();
  if (typeof b.banner_note === 'string') db.store_settings.banner_note = b.banner_note.trim();
  if (typeof b.store_name === 'string' && b.store_name.trim()) db.store_settings.store_name = b.store_name.trim();
  if (typeof b.admin_phone === 'string' && b.admin_phone.replace(/\D/g, '').length >= 10) {
    db.store_settings.admin_phone = normalizePhone(b.admin_phone);
  }
  if (typeof b.upi_id === 'string' && b.upi_id.trim()) db.store_settings.upi_id = b.upi_id.trim();
  if (typeof b.hero_tagline === 'string') db.store_settings.hero_tagline = b.hero_tagline.trim();
  if (typeof b.hero_headline === 'string' && b.hero_headline.trim()) db.store_settings.hero_headline = b.hero_headline.trim();
  if (typeof b.hero_paragraph === 'string') db.store_settings.hero_paragraph = b.hero_paragraph.trim();

  saveDb(db);
  return res.json({ ok: true, store: db.store_settings });
});

app.post('/api/owner/products', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const b = getBodyObject(req);
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const priceInr = Number(b.price_inr);
  if (!name || !Number.isFinite(priceInr) || priceInr <= 0) {
    return res.status(400).json({ error: 'Please enter an outfit name and valid price in ₹.' });
  }

  const gender: ProductRow['gender'] =
    typeof b.gender === 'string' && VALID_GENDERS.includes(b.gender as ProductRow['gender'])
      ? (b.gender as ProductRow['gender'])
      : 'women';
  const ageGroup: ProductRow['age_group'] =
    typeof b.age_group === 'string' && VALID_AGE_GROUPS.includes(b.age_group as ProductRow['age_group'])
      ? (b.age_group as ProductRow['age_group'])
      : 'adult';
  const availStatus: NonNullable<ProductRow['availability_status']> =
    typeof b.availability_status === 'string' &&
    VALID_AVAILABILITY.includes(b.availability_status as NonNullable<ProductRow['availability_status']>)
      ? (b.availability_status as NonNullable<ProductRow['availability_status']>)
      : 'available';

  const category = (typeof b.category === 'string' && b.category.trim()) || 'New Arrivals';
  const autoStudio = pickAutoStudioImages({ gender, age_group: ageGroup, category });

  const rawImageInput = typeof b.image_url === 'string' ? b.image_url.trim() : '';
  const safeImg =
    rawImageInput && rawImageInput !== 'auto'
      ? safeImageUrl(rawImageInput)
      : autoStudio.image_url;
  if (safeImg === null) {
    return res.status(400).json({ error: 'Invalid product image URL.' });
  }

  const rawModelInput = typeof b.model_image_url === 'string' ? b.model_image_url.trim() : '';
  const safeModelImg =
    rawModelInput && rawModelInput !== 'auto'
      ? safeImageUrl(rawModelInput)
      : autoStudio.model_image_url;
  if (safeModelImg === null) {
    return res.status(400).json({ error: 'Invalid AI model image URL.' });
  }

  const maxLimitNum = Number(b.max_qty_per_order);
  const maxQtyPerOrder =
    Number.isFinite(maxLimitNum) && maxLimitNum > 0 ? Math.floor(maxLimitNum) : null;

  const productId = `prod_${Date.now().toString(36)}`;
  const pricePaise = Math.round(priceInr * 100);
  const newProduct: ProductRow = {
    id: productId,
    sku_prefix: `TBM-${db.products.length + 1}`,
    name,
    category,
    age_group: ageGroup,
    gender,
    fabric: (typeof b.fabric === 'string' && b.fabric.trim()) || 'Pure Cotton',
    fit: (typeof b.fit === 'string' && b.fit.trim()) || 'Regular Fit',
    mrp_paise: Math.round(pricePaise * 1.2),
    selling_price_paise: pricePaise,
    tax_rate_bps: priceInr >= 1000 ? 1200 : 500,
    image_url: safeImg || autoStudio.image_url,
    model_image_url: safeModelImg || autoStudio.model_image_url,
    is_active: 1,
    availability_status: availStatus,
    max_qty_per_order: maxQtyPerOrder,
    limited_note: typeof b.limited_note === 'string' ? b.limited_note.trim() : '',
    updated_at: new Date().toISOString(),
  };

  db.products.unshift(newProduct);
  const rawSizes = Array.isArray(b.sizes)
    ? b.sizes.map((s) => String(s || '').trim()).filter(Boolean)
    : [];
  const sizes = rawSizes.length > 0 ? rawSizes : ['One Size'];
  const rawStock = Number(b.stock_per_size);
  const qty = Number.isFinite(rawStock) ? Math.max(0, Math.floor(rawStock)) : 0;

  sizes.forEach((sizeLabel, idx) => {
    db.product_variants.push({
      id: `var_${productId}_${idx + 1}`,
      product_id: productId,
      barcode: `890${Date.now().toString().slice(-9)}${idx}`,
      size_label: sizeLabel,
      color_name: (typeof b.color_name === 'string' && b.color_name.trim()) || 'Natural',
      stock_on_hand: qty,
      reserved_qty: 0,
      is_available: qty > 0 ? 1 : 0,
      reorder_level: 2,
    });
  });

  saveDb(db);
  return res.status(201).json({ ok: true, product: newProduct });
});

app.post('/api/owner/products/:id/details', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const prod = db.products.find((p) => p.id === req.params.id);
  if (!prod) return res.status(404).json({ error: 'Outfit not found.' });

  const b = getBodyObject(req);
  if (b.price_inr !== undefined) {
    const parsedPrice = Number(b.price_inr);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({ error: 'Please enter a valid price in ₹.' });
    }
    prod.selling_price_paise = Math.round(parsedPrice * 100);
  }
  if (typeof b.name === 'string' && b.name.trim()) prod.name = b.name.trim();
  if (typeof b.fabric === 'string' && b.fabric.trim()) prod.fabric = b.fabric.trim();
  if (typeof b.fit === 'string' && b.fit.trim()) prod.fit = b.fit.trim();
  if (typeof b.category === 'string' && b.category.trim()) prod.category = b.category.trim();
  if (typeof b.gender === 'string' && VALID_GENDERS.includes(b.gender as ProductRow['gender'])) {
    prod.gender = b.gender as ProductRow['gender'];
  }
  if (typeof b.age_group === 'string' && VALID_AGE_GROUPS.includes(b.age_group as ProductRow['age_group'])) {
    prod.age_group = b.age_group as ProductRow['age_group'];
  }
  if (b.image_url === 'auto') {
    prod.image_url = pickAutoStudioImages({ gender: prod.gender, age_group: prod.age_group, category: prod.category }).image_url;
  } else if (b.image_url !== undefined) {
    const safeImg = safeImageUrl(b.image_url);
    if (safeImg === null) {
      return res.status(400).json({ error: 'Invalid product image URL.' });
    }
    if (safeImg) prod.image_url = safeImg;
  }
  if (b.model_image_url === 'auto') {
    prod.model_image_url = pickAutoStudioImages({ gender: prod.gender, age_group: prod.age_group, category: prod.category }).model_image_url;
  } else if (b.model_image_url !== undefined) {
    const safeModel = safeImageUrl(b.model_image_url);
    if (safeModel === null) {
      return res.status(400).json({ error: 'Invalid AI model image URL.' });
    }
    if (safeModel) prod.model_image_url = safeModel;
  }
  if (
    typeof b.availability_status === 'string' &&
    VALID_AVAILABILITY.includes(b.availability_status as NonNullable<ProductRow['availability_status']>)
  ) {
    prod.availability_status = b.availability_status as ProductRow['availability_status'];
  }
  if (b.max_qty_per_order === null || b.max_qty_per_order === 0) {
    prod.max_qty_per_order = null;
  } else if (b.max_qty_per_order !== undefined) {
    const parsedLimit = Number(b.max_qty_per_order);
    if (Number.isFinite(parsedLimit) && parsedLimit > 0) {
      prod.max_qty_per_order = Math.floor(parsedLimit);
    }
  }
  if (typeof b.limited_note === 'string') prod.limited_note = b.limited_note.trim();

  prod.updated_at = new Date().toISOString();
  saveDb(db);
  return res.json({ ok: true, product: prod });
});

app.post('/api/owner/products/:id/availability', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const prod = db.products.find((p) => p.id === req.params.id);
  if (!prod) return res.status(404).json({ error: 'Outfit not found.' });

  const b = getBodyObject(req);
  if (b.availability_status !== undefined) {
    if (
      typeof b.availability_status !== 'string' ||
      !VALID_AVAILABILITY.includes(b.availability_status as NonNullable<ProductRow['availability_status']>)
    ) {
      return res.status(400).json({ error: 'Invalid availability status.' });
    }
    prod.availability_status = b.availability_status as ProductRow['availability_status'];
  }
  if (b.max_qty_per_order !== undefined) {
    if (b.max_qty_per_order === null) {
      prod.max_qty_per_order = null;
    } else {
      const lim = Number(b.max_qty_per_order);
      prod.max_qty_per_order = Number.isFinite(lim) && lim > 0 ? Math.floor(lim) : null;
    }
  }
  if (typeof b.limited_note === 'string') prod.limited_note = b.limited_note.trim();
  prod.updated_at = new Date().toISOString();
  saveDb(db);
  return res.json({ ok: true, product: prod });
});

app.delete('/api/owner/products/:id', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  if (!db.products.some((p) => p.id === req.params.id)) return res.status(404).json({ error: 'Outfit not found.' });
  db.products = db.products.filter((p) => p.id !== req.params.id);
  db.product_variants = db.product_variants.filter((v) => v.product_id !== req.params.id);
  saveDb(db);
  return res.json({ ok: true });
});

app.post('/api/owner/products/:id/price', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const prod = db.products.find((p) => p.id === req.params.id);
  if (!prod) return res.status(404).json({ error: 'Product not found.' });
  const b = getBodyObject(req);
  const priceInr = Number(b.price_inr);
  if (!Number.isFinite(priceInr) || priceInr <= 0) {
    return res.status(400).json({ error: 'Please enter a valid price in ₹.' });
  }
  prod.selling_price_paise = Math.round(priceInr * 100);
  prod.updated_at = new Date().toISOString();
  saveDb(db);
  return res.json({ ok: true, product: prod });
});

app.post('/api/owner/variants/:id/stock', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const variant = db.product_variants.find((v) => v.id === req.params.id);
  if (!variant) return res.status(404).json({ error: 'Size not found.' });
  const b = getBodyObject(req);
  if (typeof b.is_available === 'boolean') variant.is_available = b.is_available ? 1 : 0;
  if (b.stock_on_hand !== undefined) {
    const qty = Number(b.stock_on_hand);
    if (!Number.isFinite(qty) || qty < 0) {
      return res.status(400).json({ error: 'Stock count must be 0 or higher.' });
    }
    variant.stock_on_hand = Math.floor(qty);
  }
  saveDb(db);
  return res.json({ ok: true, variant });
});

app.post('/api/owner/reset-shop', requireOwnerAuth, (_req, res) => {
  const db = resetDb();
  return res.json({ ok: true, store_settings: db.store_settings });
});

// ============================================================================
// 5. WHATSAPP CHAT & IN-STORE BILLING
// ============================================================================
app.post('/api/owner/whatsapp/send-customer', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const b = getBodyObject(req);
  const customerPhone = typeof b.customer_phone === 'string' ? normalizePhone(b.customer_phone) : '';
  const bodyText = typeof b.body_text === 'string' ? b.body_text.trim() : '';
  const relatedTxnId = typeof b.related_txn_id === 'string' ? b.related_txn_id : null;

  if (!customerPhone || customerPhone.length < 10 || !bodyText) {
    return res.status(400).json({ error: 'Valid customer phone and message text are required.' });
  }
  db.whatsapp_messages.push({
    id: `wa_chat_${Date.now().toString(36)}`,
    wa_message_id: `wamid.chat.${Date.now().toString(36)}`,
    direction: 'outbound',
    sender_phone: db.store_settings.admin_phone,
    customer_phone: customerPhone,
    command_parsed: 'OWNER_CUSTOMER_CHAT',
    body_text: bodyText,
    related_txn_id: relatedTxnId,
    created_at: new Date().toISOString(),
  });
  saveDb(db);
  return res.json({ ok: true, messages: db.whatsapp_messages });
});

app.get('/api/pos/barcode/:code', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const code = String(req.params.code || '').trim().toLowerCase();
  const variant = db.product_variants.find((v) => v.barcode.toLowerCase() === code);
  if (!variant) return res.status(404).json({ error: `Item code ${req.params.code} not found.` });
  const product = db.products.find((p) => p.id === variant.product_id);
  if (!product) return res.status(404).json({ error: 'Outfit missing.' });
  return res.json({
    variant: { ...variant, available_qty: Math.max(0, variant.stock_on_hand - variant.reserved_qty) },
    product,
  });
});

app.get('/api/orders', requireOwnerAuth, (req, res) => {
  const db = loadDb();
  const phoneParam = typeof req.query.phone === 'string' ? normalizePhone(req.query.phone) : '';
  const customer = phoneParam ? db.customers.find((c) => c.whatsapp_phone === phoneParam) || null : null;
  const txns = phoneParam
    ? customer
      ? db.transactions.filter((t) => t.customer_id === customer.id)
      : []
    : db.transactions;
  const orders = txns.map((t) => ({
    ...t,
    customer: db.customers.find((c) => c.id === t.customer_id) || null,
    items: db.transaction_items.filter((i) => i.transaction_id === t.id),
  }));
  const point_ledger = customer
    ? db.point_ledger.filter((l) => l.customer_id === customer.id)
    : db.point_ledger.slice(0, 20);
  return res.json({ customer, orders, point_ledger, store: db.store_settings });
});

app.post('/api/pos/sync-offline', requireOwnerAuth, (_req, res) => {
  const db = loadDb();
  let syncedCount = 0;
  for (const txn of db.transactions) {
    if (txn.sync_state === 'pending_offline_sync') {
      txn.sync_state = 'synced';
      syncedCount++;
    }
  }
  saveDb(db);
  return res.json({ ok: true, synced_count: syncedCount });
});

// Return clean JSON 404 for unknown API paths in both dev and production
app.use('/api', (_req, res) => {
  return res.status(404).json({ error: 'API endpoint not found.' });
});

// ============================================================================
// 6. START SERVER (SERVES PLAIN HTML PAGES + API)
// ============================================================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    app.get(['/owner', '/owner/'], (_req, res) => res.redirect('/owner.html'));
    app.get(['/policy', '/policy/'], (_req, res) => res.redirect('/policy.html'));
    app.get(['/shop', '/index'], (_req, res) => res.redirect('/index.html'));
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'mpa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get(['/owner', '/owner/', '/owner.html'], (_req, res) => res.sendFile(path.join(distPath, 'owner.html')));
    app.get(['/policy', '/policy/', '/policy.html'], (_req, res) => res.sendFile(path.join(distPath, 'policy.html')));
    app.get(['/shop', '/index', '/index.html', '/'], (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
    app.get('*', (_req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }
  app.listen(PORT, '0.0.0.0', () => console.log(`Shop server running on http://0.0.0.0:${PORT}`));
}

startServer().catch((err) => {
  console.error('Failed to start shop server:', err);
  process.exit(1);
});
