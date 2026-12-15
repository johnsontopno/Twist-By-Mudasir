import fs from 'fs';
import path from 'path';
import { INITIAL_SHOP_PRODUCTS, SHOP_DETAILS } from '../SHOP_SETTINGS.ts';

export interface ProductRow {
  id: string;
  sku_prefix: string;
  name: string;
  category: string;
  age_group: 'toddler' | 'kids' | 'teens' | 'adult';
  gender: 'women' | 'men' | 'unisex' | 'boys' | 'girls';
  fabric: string;
  fit: string;
  mrp_paise: number;
  selling_price_paise: number;
  tax_rate_bps: number;
  image_url: string;
  model_image_url?: string;
  is_active: number;
  availability_status?: 'available' | 'limited' | 'not_available';
  max_qty_per_order?: number | null;
  limited_note?: string;
  updated_at: string;
}

export interface ProductVariantRow {
  id: string;
  product_id: string;
  barcode: string;
  size_label: string;
  color_name: string;
  stock_on_hand: number;
  reserved_qty: number;
  is_available: number;
  reorder_level: number;
}

export interface CustomerRow {
  id: string;
  whatsapp_phone: string;
  full_name: string;
  preferred_sizes: string;
  loyalty_tier: 'sage' | 'rose' | 'atelier';
  points_balance: number;
  lifetime_spend_paise: number;
  created_at: string;
}

export interface TransactionRow {
  id: string;
  customer_id: string | null;
  channel: 'whatsapp_tab' | 'online_upi' | 'local_delivery' | 'in_store_pos';
  owner_approval: 'waiting_thumb' | 'confirmed' | 'cancelled' | 'not_required';
  payment_status: 'unpaid' | 'paid_claimed' | 'paid_verified' | 'refund_initiated' | 'refunded';
  payment_method: 'upi' | 'card' | 'cash' | 'cod' | 'tab_deferred' | null;
  upi_txn_ref: string | null;
  subtotal_paise: number;
  tax_paise: number;
  points_redeemed: number;
  total_paise: number;
  delivery_address: string | null;
  customer_location: string | null;
  delivery_status: 'preparing' | 'dispatched' | 'out_for_delivery' | 'delivered' | 'undeliverable';
  delivery_eta: string | null;
  sync_state: 'synced' | 'pending_offline_sync';
  wa_alert_msg_id: string | null;
  is_public_hidden?: boolean;
  cancellation_source?: 'customer_whatsapp_request' | 'owner_undeliverable' | null;
  created_at: string;
}

export interface TransactionItemRow {
  id: string;
  transaction_id: string;
  variant_id: string;
  barcode_snapshot: string;
  product_title_snapshot: string;
  size_snapshot: string;
  qty: number;
  unit_price_paise: number;
  line_total_paise: number;
}

export interface PointLedgerRow {
  id: string;
  customer_id: string;
  transaction_id: string | null;
  entry_type: 'earn' | 'redeem' | 'bonus' | 'reversal';
  points_delta: number;
  balance_after: number;
  rule_applied: string;
  created_at: string;
}

export interface WhatsAppMessageRow {
  id: string;
  wa_message_id: string;
  direction: 'inbound' | 'outbound';
  sender_phone: string;
  customer_phone?: string;
  command_parsed: string | null;
  body_text: string;
  related_txn_id?: string | null;
  created_at: string;
}

export interface RefundReceiptRow {
  id: string;
  receipt_number: string;
  transaction_id: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_location: string;
  product_handed_over: boolean;
  reason: string;
  refund_amount_paise: number;
  original_payment_method: string;
  original_payment_ref: string | null;
  refund_sla: string;
  refund_status: 'initiated_24h' | 'settled';
  items_snapshot: Array<{
    title: string;
    size: string;
    barcode: string;
    qty: number;
    line_total_paise: number;
  }>;
  issued_by_phone: string;
  issued_at: string;
}

export interface StoreSettings {
  store_name: string;
  upi_id: string;
  admin_phone: string;
  is_open: boolean;
  status_note: string;
  banner_note: string;
  hero_tagline?: string;
  hero_headline?: string;
  hero_paragraph?: string;
  hero_picture?: string;
  last_owner_inbound_at: string;
}

export interface BoutiqueDatabase {
  products: ProductRow[];
  product_variants: ProductVariantRow[];
  customers: CustomerRow[];
  transactions: TransactionRow[];
  transaction_items: TransactionItemRow[];
  point_ledger: PointLedgerRow[];
  whatsapp_messages: WhatsAppMessageRow[];
  refund_receipts: RefundReceiptRow[];
  store_settings: StoreSettings;
  owner_pin: string;
  next_txn_seq: number;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'boutique-db.json');

export function pickAutoStudioImages(params: {
  gender?: string;
  age_group?: string;
  category?: string;
}): { image_url: string; model_image_url: string } {
  const g = String(params.gender || 'women').toLowerCase();
  const a = String(params.age_group || 'adult').toLowerCase();
  const c = String(params.category || '').toLowerCase();

  // Kids & Toddlers
  if (a === 'toddler' || a === 'kids' || g === 'girls' || g === 'boys') {
    if (g === 'girls') {
      return {
        image_url: '/src/assets/images/product_kids_coord_1796885469078.jpg',
        model_image_url: '/src/assets/images/model_kids_girl_1797087516736.jpg',
      };
    }
    if (c.indexOf('hoodie') !== -1 || c.indexOf('sweat') !== -1) {
      return {
        image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM__1__1e4209eb.jpeg',
        model_image_url: '/src/assets/images/model_kids_boy_1797087515784.jpg',
      };
    }
    return {
      image_url: '/src/assets/images/product_kids_coord_1796885469078.jpg',
      model_image_url: '/src/assets/images/model_kids_boy_1797087515784.jpg',
    };
  }

  // Category-first streetwear matching for Hoodies & Sweatshirts
  if (c.indexOf('zip') !== -1 || c.indexOf('hoodie') !== -1) {
    if (g === 'men') {
      return {
        image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM_d7dc676f.jpeg',
        model_image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM__2__31b55fb0.jpeg',
      };
    }
    if (g === 'women') {
      return {
        image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM__1__1e4209eb.jpeg',
        model_image_url: '/src/assets/images/model_women_hoodie_1797087514825.jpg',
      };
    }
    return {
      image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM__1__3d037d41.jpeg',
      model_image_url: '/src/assets/images/model_teens_streetwear_1797087514908.jpg',
    };
  }

  if (c.indexOf('sweat') !== -1 || c.indexOf('crew') !== -1) {
    if (g === 'women') {
      return {
        image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM__1__1e4209eb.jpeg',
        model_image_url: '/src/assets/images/model_women_hoodie_1797087514825.jpg',
      };
    }
    return {
      image_url: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM_0f82cd3f.jpeg',
      model_image_url: '/src/assets/images/model_teens_streetwear_1797087514908.jpg',
    };
  }

  // Teens / Unisex streetwear & graphic tees
  if (a === 'teens' || g === 'unisex' || c.indexOf('tee') !== -1) {
    return {
      image_url: '/src/assets/images/product_graphic_tee_1796885467688.jpg',
      model_image_url: '/src/assets/images/model_teens_streetwear_1797087514908.jpg',
    };
  }

  // Men adult
  if (g === 'men') {
    if (c.indexOf('denim') !== -1 || c.indexOf('trouser') !== -1 || c.indexOf('pant') !== -1) {
      return {
        image_url: '/src/assets/images/product_denim_trousers_1796885467533.jpg',
        model_image_url: '/src/assets/images/model_men_linen_1797087515727.jpg',
      };
    }
    return {
      image_url: '/src/assets/images/product_linen_shirt_1796885465635.jpg',
      model_image_url: '/src/assets/images/model_men_linen_1797087515727.jpg',
    };
  }

  // Women adult default
  if (c.indexOf('trouser') !== -1 || c.indexOf('denim') !== -1) {
    return {
      image_url: '/src/assets/images/product_denim_trousers_1796885467533.jpg',
      model_image_url: '/src/assets/images/model_women_kurti_1797087514038.jpg',
    };
  }
  return {
    image_url: '/src/assets/images/product_summer_kurti_1796885467925.jpg',
    model_image_url: '/src/assets/images/model_women_kurti_1797087514038.jpg',
  };
}

// Builds the initial shop data directly from SHOP_SETTINGS.ts at the project root
function createSeedDatabase(): BoutiqueDatabase {
  const now = new Date().toISOString();
  const earlier = new Date(Date.now() - 1000 * 60 * 42).toISOString();
  const yesterday = new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString();

  const products: ProductRow[] = INITIAL_SHOP_PRODUCTS.map((item) => {
    const auto = pickAutoStudioImages({ gender: item.gender, age_group: item.ageGroup, category: item.category });
    return {
      id: item.id,
      sku_prefix: item.itemCode,
      name: item.name,
      category: item.category,
      age_group: item.ageGroup,
      gender: item.gender,
      fabric: item.fabric,
      fit: item.fit,
      mrp_paise: Math.round(item.mrpInRupees * 100),
      selling_price_paise: Math.round(item.priceInRupees * 100),
      tax_rate_bps: Math.round(item.taxPercent * 100),
      image_url: item.photo || auto.image_url,
      model_image_url: item.modelPhoto || auto.model_image_url,
      is_active: 1,
      availability_status: item.availabilityStatus || 'available',
      max_qty_per_order: item.maxQtyPerOrder ?? null,
      limited_note: item.limitedNote || '',
      updated_at: yesterday,
    };
  });

  const product_variants: ProductVariantRow[] = INITIAL_SHOP_PRODUCTS.flatMap((item) =>
    item.sizes.map((s, idx) => ({
      id: `var_${item.id}_${idx + 1}`,
      product_id: item.id,
      barcode: s.barcode,
      size_label: s.size,
      color_name: s.color,
      stock_on_hand: s.stockCount,
      reserved_qty: item.id === 'prod_linen_shirt' && s.size === 'M' ? 1 : item.id === 'prod_summer_kurti' && s.size === 'M' ? 1 : 0,
      is_available: 1,
      reorder_level: 2,
    }))
  );

  const customers: CustomerRow[] = [
    {
      id: 'cust_ananya',
      whatsapp_phone: '919820114455',
      full_name: 'Ananya Deshmukh',
      preferred_sizes: '{"adult":"M","kids":"4-5Y"}',
      loyalty_tier: 'rose',
      points_balance: 145,
      lifetime_spend_paise: 1450000,
      created_at: yesterday,
    },
    {
      id: 'cust_rohan',
      whatsapp_phone: '919811223344',
      full_name: 'Rohan Mehta',
      preferred_sizes: '{"adult":"L"}',
      loyalty_tier: 'sage',
      points_balance: 60,
      lifetime_spend_paise: 620000,
      created_at: yesterday,
    },
  ];

  const denimVar = product_variants.find((v) => v.product_id === 'prod_denim_trousers' && v.size_label === 'M');
  const linenVar = product_variants.find((v) => v.product_id === 'prod_linen_shirt' && v.size_label === 'M');
  const kurtiVar = product_variants.find((v) => v.product_id === 'prod_summer_kurti' && v.size_label === 'M');

  const transactions: TransactionRow[] = [
    {
      id: 'TXN-1041',
      customer_id: 'cust_rohan',
      channel: 'local_delivery',
      owner_approval: 'confirmed',
      payment_status: 'paid_verified',
      payment_method: 'upi',
      upi_txn_ref: 'UPI4329108842',
      subtotal_paise: 199900,
      tax_paise: 23988,
      points_redeemed: 0,
      total_paise: 223888,
      delivery_address: 'Flat 7B, Sea Breeze Apt, Pali Hill, Bandra West',
      customer_location: 'Bandra West, Mumbai 400050',
      delivery_status: 'out_for_delivery',
      delivery_eta: 'Today, 5:15 PM (25 mins away)',
      sync_state: 'synced',
      wa_alert_msg_id: null,
      created_at: yesterday,
    },
    {
      id: 'TXN-1042',
      customer_id: 'cust_ananya',
      channel: 'whatsapp_tab',
      owner_approval: 'waiting_thumb',
      payment_status: 'paid_claimed',
      payment_method: 'upi',
      upi_txn_ref: 'UPI9920145123',
      subtotal_paise: 284800,
      tax_paise: 34176,
      points_redeemed: 0,
      total_paise: 318976,
      delivery_address: '14th Road, Palm Grove Residency, Khar West',
      customer_location: 'Khar West, Mumbai 400052',
      delivery_status: 'preparing',
      delivery_eta: 'Dispatching today by 6:30 PM',
      sync_state: 'synced',
      wa_alert_msg_id: 'wamid.HBgMOTE5ODIwMTE0NDU1FQIAERgSQkQ2MTk',
      created_at: earlier,
    },
  ];

  const transaction_items: TransactionItemRow[] = [
    {
      id: 'titem_1041_1',
      transaction_id: 'TXN-1041',
      variant_id: denimVar?.id || 'var_dnm_m',
      barcode_snapshot: denimVar?.barcode || '8901201004012',
      product_title_snapshot: 'Raw Indigo Straight Denim',
      size_snapshot: 'M',
      qty: 1,
      unit_price_paise: 199900,
      line_total_paise: 199900,
    },
    {
      id: 'titem_1042_1',
      transaction_id: 'TXN-1042',
      variant_id: linenVar?.id || 'var_lin_m',
      barcode_snapshot: linenVar?.barcode || '8901201001028',
      product_title_snapshot: 'Sage Organic Linen Shirt',
      size_snapshot: 'M',
      qty: 1,
      unit_price_paise: 149900,
      line_total_paise: 149900,
    },
    {
      id: 'titem_1042_2',
      transaction_id: 'TXN-1042',
      variant_id: kurtiVar?.id || 'var_kur_m',
      barcode_snapshot: kurtiVar?.barcode || '8901201003022',
      product_title_snapshot: 'Dusty Rose Handloom Kurti',
      size_snapshot: 'M',
      qty: 1,
      unit_price_paise: 134900,
      line_total_paise: 134900,
    },
  ];

  const point_ledger: PointLedgerRow[] = [
    {
      id: 'pt_seed_1',
      customer_id: 'cust_ananya',
      transaction_id: null,
      entry_type: 'bonus',
      points_delta: 123,
      balance_after: 123,
      rule_applied: 'opening_balance',
      created_at: yesterday,
    },
    {
      id: 'pt_seed_2',
      customer_id: 'cust_ananya',
      transaction_id: 'TXN-1041',
      entry_type: 'earn',
      points_delta: 22,
      balance_after: 145,
      rule_applied: '1_pt_per_100_inr',
      created_at: yesterday,
    },
    {
      id: 'pt_seed_3',
      customer_id: 'cust_rohan',
      transaction_id: null,
      entry_type: 'bonus',
      points_delta: 60,
      balance_after: 60,
      rule_applied: 'welcome_credit',
      created_at: yesterday,
    },
  ];

  const whatsapp_messages: WhatsAppMessageRow[] = [
    {
      id: 'wa_msg_1',
      wa_message_id: 'wamid.HBgMOTE5ODIwMTE0NDU1FQIAERgSQkQ2MTk',
      direction: 'inbound',
      sender_phone: '919820114455',
      customer_phone: '919820114455',
      command_parsed: 'CUSTOMER_ORDER_INQUIRY',
      body_text:
        'Hi! Placed order TXN-1042: Sage Organic Linen Shirt (M) x1, Dusty Rose Handloom Kurti (M) x1 — ₹3,189.76. Delivery to Khar West, Mumbai 400052. Sent UPI ref UPI9920145123.',
      related_txn_id: 'TXN-1042',
      created_at: earlier,
    },
    {
      id: 'wa_msg_2',
      wa_message_id: 'wamid.outbound.seed2',
      direction: 'outbound',
      sender_phone: '919811223344',
      customer_phone: '919811223344',
      command_parsed: 'DELIVERY_ETA_UPDATE',
      body_text:
        'Hi Rohan, your Raw Indigo Straight Denim (M) for TXN-1041 is out for delivery to Bandra West, Mumbai 400050. Rider arrives today by 5:15 PM (25 mins away).',
      related_txn_id: 'TXN-1041',
      created_at: earlier,
    },
  ];

  return {
    products,
    product_variants,
    customers,
    transactions,
    transaction_items,
    point_ledger,
    whatsapp_messages,
    refund_receipts: [],
    store_settings: {
      store_name: SHOP_DETAILS.shopName,
      upi_id: SHOP_DETAILS.upiId,
      admin_phone: SHOP_DETAILS.whatsappNumber,
      is_open: SHOP_DETAILS.isShopOpen,
      status_note: SHOP_DETAILS.openHoursMessage,
      banner_note: SHOP_DETAILS.announcementBanner,
      hero_tagline: SHOP_DETAILS.heroTagline,
      hero_headline: SHOP_DETAILS.heroHeadline,
      hero_paragraph: SHOP_DETAILS.heroParagraph,
      hero_picture: SHOP_DETAILS.heroPicture,
      last_owner_inbound_at: now,
    },
    owner_pin: SHOP_DETAILS.ownerLoginPin,
    next_txn_seq: 1043,
  };
}

let cachedDb: BoutiqueDatabase | null = null;

export function loadDb(): BoutiqueDatabase {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as BoutiqueDatabase;
      if (!Array.isArray(parsed.refund_receipts)) parsed.refund_receipts = [];
      if (!parsed.owner_pin) parsed.owner_pin = SHOP_DETAILS.ownerLoginPin;
      if (Array.isArray(parsed.products)) {
        parsed.products = parsed.products.map((p) => {
          if (!p.model_image_url) {
            const auto = pickAutoStudioImages({ gender: p.gender, age_group: p.age_group, category: p.category });
            return { ...p, model_image_url: auto.model_image_url, image_url: p.image_url || auto.image_url };
          }
          return p;
        });
      }
      cachedDb = parsed;
      return cachedDb;
    } catch {
      cachedDb = createSeedDatabase();
      saveDb(cachedDb);
      return cachedDb;
    }
  }
  cachedDb = createSeedDatabase();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: BoutiqueDatabase): void {
  cachedDb = db;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

export function resetDb(): BoutiqueDatabase {
  const seed = createSeedDatabase();
  saveDb(seed);
  return seed;
}

export function normalizePhone(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function computeTier(lifetimePaise: number): 'sage' | 'rose' | 'atelier' {
  if (lifetimePaise >= 2500000) return 'atelier';
  if (lifetimePaise >= 1000000) return 'rose';
  return 'sage';
}

export function findOrCreateCustomer(
  db: BoutiqueDatabase,
  phoneInput: string,
  fullName?: string
): CustomerRow {
  const phone = normalizePhone(phoneInput);
  let cust = db.customers.find((c) => c.whatsapp_phone === phone);
  if (!cust) {
    cust = {
      id: `cust_${Date.now().toString(36)}`,
      whatsapp_phone: phone,
      full_name: fullName?.trim() || 'Boutique Guest',
      preferred_sizes: '{}',
      loyalty_tier: 'sage',
      points_balance: 0,
      lifetime_spend_paise: 0,
      created_at: new Date().toISOString(),
    };
    db.customers.push(cust);
  } else if (fullName && fullName.trim() && cust.full_name === 'Boutique Guest') {
    cust.full_name = fullName.trim();
  }
  return cust;
}

export function appendLedgerEntry(
  db: BoutiqueDatabase,
  customer: CustomerRow,
  transactionId: string | null,
  entryType: PointLedgerRow['entry_type'],
  delta: number,
  ruleApplied: string
): PointLedgerRow {
  const nextBalance = Math.max(0, customer.points_balance + delta);
  customer.points_balance = nextBalance;
  const entry: PointLedgerRow = {
    id: `pt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    customer_id: customer.id,
    transaction_id: transactionId,
    entry_type: entryType,
    points_delta: delta,
    balance_after: nextBalance,
    rule_applied: ruleApplied,
    created_at: new Date().toISOString(),
  };
  db.point_ledger.unshift(entry);
  return entry;
}

export function formatInr(paise: number): string {
  return `₹${(paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function restoreOrderStock(db: BoutiqueDatabase, txn: TransactionRow): TransactionItemRow[] {
  const items = db.transaction_items.filter((i) => i.transaction_id === txn.id);
  for (const item of items) {
    const variant = db.product_variants.find((v) => v.id === item.variant_id);
    if (!variant) continue;
    if (txn.owner_approval === 'waiting_thumb') {
      variant.reserved_qty = Math.max(0, variant.reserved_qty - item.qty);
    } else if (txn.owner_approval === 'confirmed') {
      variant.stock_on_hand += item.qty;
    }
  }
  return items;
}

export function reverseCustomerPointsOnRefund(
  db: BoutiqueDatabase,
  customer: CustomerRow | null,
  txn: TransactionRow,
  ruleName: string
): void {
  if (!customer || txn.payment_status !== 'paid_verified') return;
  const earnedPts = Math.floor(txn.total_paise / 10000);
  if (earnedPts > 0) {
    appendLedgerEntry(db, customer, txn.id, 'reversal', -earnedPts, ruleName);
  }
  customer.lifetime_spend_paise = Math.max(0, customer.lifetime_spend_paise - txn.total_paise);
  customer.loyalty_tier = computeTier(customer.lifetime_spend_paise);
}

export function createDualRefundReceipt(params: {
  db: BoutiqueDatabase;
  txn: TransactionRow;
  customer: CustomerRow | null;
  items: TransactionItemRow[];
  reason: string;
  refundAmountPaise: number;
  refundSla: string;
}): RefundReceiptRow {
  const { db, txn, customer, items, reason, refundAmountPaise, refundSla } = params;
  const receiptNumber = `REF-${txn.id.replace('TXN-', '')}-${Date.now().toString().slice(-4)}`;
  const receipt: RefundReceiptRow = {
    id: `rec_${Date.now().toString(36)}`,
    receipt_number: receiptNumber,
    transaction_id: txn.id,
    customer_id: customer?.id || null,
    customer_name: customer?.full_name || 'Boutique Customer',
    customer_phone: customer?.whatsapp_phone || '',
    customer_location: txn.customer_location || txn.delivery_address || 'Customer Location',
    product_handed_over: false,
    reason,
    refund_amount_paise: refundAmountPaise,
    original_payment_method: txn.payment_method || 'upi',
    original_payment_ref: txn.upi_txn_ref,
    refund_sla: refundSla,
    refund_status: 'initiated_24h',
    items_snapshot: items.map((it) => ({
      title: it.product_title_snapshot,
      size: it.size_snapshot,
      barcode: it.barcode_snapshot,
      qty: it.qty,
      line_total_paise: it.line_total_paise,
    })),
    issued_by_phone: db.store_settings.admin_phone,
    issued_at: new Date().toISOString(),
  };
  db.refund_receipts.unshift(receipt);
  return receipt;
}

