/**
 * ============================================================================
 *  TWIST BY MUDASIR — EASY SHOP EDITOR (TEXT, PICTURES & PRICES)
 * ============================================================================
 *  EASIEST WAY TO EDIT: Log in on the website ("Owner Login" -> PIN: 2026)
 *  and open "Catalog & Stock". You can search and change any paragraph,
 *  picture, or price right there with zero coding!
 *
 *  IF EDITING THIS FILE DIRECTLY (Ctrl+F / Cmd+F):
 *  - To find paragraphs/text  -> search for: PARAGRAPH
 *  - To find pictures/photos  -> search for: PICTURE
 *  - To find price rates      -> search for: PRICE RATE
 * ============================================================================
 */

export const SHOP_DETAILS = {
  // [PARAGRAPH] Your boutique name shown at the top and on bills
  shopName: 'Twist by Mudasir',

  // Your business WhatsApp number (include 91 before 10-digit Indian number)
  whatsappNumber: '919820114455',

  // Owner login 4-digit PIN (used to log in to the Owner Desk)
  ownerLoginPin: '2026',

  // Your UPI ID for online customer payments
  upiId: 'twistbymudasir@okaxis',

  // Is your shop currently open? (true = Open, false = Closed)
  isShopOpen: true,

  // [PARAGRAPH] Short timing message shown to customers
  openHoursMessage: 'Open today 10:30 AM – 8:30 PM',

  // [PARAGRAPH] Announcement banner shown at the top of the shop
  announcementBanner: 'New Twist by Mudasir Signature Hoodies, Sweatshirts & Kids Collection live with 3D AI Model View',

  // [PARAGRAPH] Small top line on the homepage banner
  heroTagline: 'Women · Men · Teens · Kids & Toddlers · 3D AI Model Zoom',

  // [PARAGRAPH] Big main headline on the homepage banner
  heroHeadline: 'Signature streetwear hoodies, sweatshirts, handloom linens, and all-age outfits',

  // [PARAGRAPH] Welcome paragraph on the homepage banner
  heroParagraph:
    'Inspect every stitch with 3D Zoom In / Zoom Out and AI Model Preview across Women, Men, Teens, Boys, Girls, and Toddlers. Order directly on WhatsApp with no login required.',

  // [PICTURE] Main banner photo on the homepage
  heroPicture: '/src/assets/images/boutique_hero_lookbook_1796885465776.jpg',
};

export interface EasyProductItem {
  id: string;
  itemCode: string;
  name: string;
  category: string;
  gender: 'women' | 'men' | 'girls' | 'boys' | 'unisex';
  ageGroup: 'toddler' | 'kids' | 'teens' | 'adult';
  fabric: string;
  fit: string;
  mrpInRupees: number;
  priceInRupees: number;
  taxPercent: number;
  photo: string;
  modelPhoto?: string;
  availabilityStatus?: 'available' | 'limited' | 'not_available';
  maxQtyPerOrder?: number | null;
  limitedNote?: string;
  sizes: Array<{
    size: string;
    color: string;
    stockCount: number;
    barcode: string;
  }>;
}

export const INITIAL_SHOP_PRODUCTS: EasyProductItem[] = [
  {
    id: 'prod_twist_black_zip_hoodie',
    itemCode: 'TBM-ZIP-001',
    name: 'Twist Signature Black Two-Way Zip Hoodie',
    category: 'Zip Hoodies',
    gender: 'unisex',
    ageGroup: 'teens',
    // [PARAGRAPH] Product description text
    fabric: '420 GSM Brushed Fleece Cotton with Chest Embroidery',
    fit: 'Structured Oversized Streetwear',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 2699,
    priceInRupees: 2199,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM__1__3d037d41.jpeg',
    modelPhoto: '/src/assets/images/model_teens_streetwear_1797087514908.jpg',
    sizes: [
      { size: 'S', color: 'Jet Black', stockCount: 8, barcode: '8901201011011' },
      { size: 'M', color: 'Jet Black', stockCount: 12, barcode: '8901201011028' },
      { size: 'L', color: 'Jet Black', stockCount: 9, barcode: '8901201011035' },
      { size: 'XL', color: 'Jet Black', stockCount: 5, barcode: '8901201011042' },
    ],
  },
  {
    id: 'prod_twist_slate_clasp_hoodie',
    itemCode: 'TBM-ZIP-002',
    name: 'Slate Grey Clasp-Front Utility Hoodie',
    category: 'Zip Hoodies',
    gender: 'men',
    ageGroup: 'adult',
    // [PARAGRAPH] Product description text
    fabric: '440 GSM Heavyweight French Terry with Metal Clasp Hardware',
    fit: 'Boxy Cropped Studio Fit',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 2999,
    priceInRupees: 2499,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM__2__31b55fb0.jpeg',
    modelPhoto: '/src/assets/images/model_men_linen_1797087515727.jpg',
    sizes: [
      { size: 'S', color: 'Slate Charcoal', stockCount: 5, barcode: '8901201012018' },
      { size: 'M', color: 'Slate Charcoal', stockCount: 8, barcode: '8901201012025' },
      { size: 'L', color: 'Slate Charcoal', stockCount: 7, barcode: '8901201012032' },
      { size: 'XL', color: 'Slate Charcoal', stockCount: 4, barcode: '8901201012049' },
    ],
  },
  {
    id: 'prod_twist_forest_panel_crew',
    itemCode: 'TBM-CRW-003',
    name: 'Forest Emerald Contrast Panel Sweatshirt',
    category: 'Crewneck Sweatshirts',
    gender: 'women',
    ageGroup: 'adult',
    // [PARAGRAPH] Product description text
    fabric: '380 GSM Combed Loopback Fleece with Cream Cut-and-Sew Panels',
    fit: 'Relaxed Drop-Shoulder',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 2299,
    priceInRupees: 1849,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM__1__1e4209eb.jpeg',
    modelPhoto: '/src/assets/images/model_women_hoodie_1797087514825.jpg',
    sizes: [
      { size: 'S', color: 'Forest Emerald', stockCount: 7, barcode: '8901201013015' },
      { size: 'M', color: 'Forest Emerald', stockCount: 10, barcode: '8901201013022' },
      { size: 'L', color: 'Forest Emerald', stockCount: 6, barcode: '8901201013039' },
      { size: 'XL', color: 'Forest Emerald', stockCount: 4, barcode: '8901201013046' },
    ],
  },
  {
    id: 'prod_twist_obsidian_brush_crew',
    itemCode: 'TBM-CRW-004',
    name: 'Obsidian Brush-Stroke Signature Sweatshirt',
    category: 'Crewneck Sweatshirts',
    gender: 'unisex',
    ageGroup: 'adult',
    // [PARAGRAPH] Product description text
    fabric: '380 GSM Bio-Washed Cotton Fleece with Graphic Panel',
    fit: 'Contemporary Street Cut',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 2399,
    priceInRupees: 1899,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.03_AM_0f82cd3f.jpeg',
    modelPhoto: '/src/assets/images/model_teens_streetwear_1797087514908.jpg',
    sizes: [
      { size: 'S', color: 'Obsidian Black', stockCount: 6, barcode: '8901201014012' },
      { size: 'M', color: 'Obsidian Black', stockCount: 9, barcode: '8901201014029' },
      { size: 'L', color: 'Obsidian Black', stockCount: 7, barcode: '8901201014036' },
      { size: 'XL', color: 'Obsidian Black', stockCount: 4, barcode: '8901201014043' },
    ],
  },
  {
    id: 'prod_twist_emerald_zip_hoodie',
    itemCode: 'TBM-ZIP-005',
    name: 'Emerald Two-Way Zip Studio Hoodie',
    category: 'Zip Hoodies',
    gender: 'men',
    ageGroup: 'teens',
    // [PARAGRAPH] Product description text
    fabric: '410 GSM Heavy Fleece Cotton with Dual-Slider Chrome Zip',
    fit: 'Relaxed Studio Layering',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 2599,
    priceInRupees: 2099,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM_d7dc676f.jpeg',
    modelPhoto: '/src/assets/images/model_women_hoodie_1797087514825.jpg',
    sizes: [
      { size: 'S', color: 'Deep Emerald', stockCount: 6, barcode: '8901201015019' },
      { size: 'M', color: 'Deep Emerald', stockCount: 10, barcode: '8901201015026' },
      { size: 'L', color: 'Deep Emerald', stockCount: 6, barcode: '8901201015033' },
      { size: 'XL', color: 'Deep Emerald', stockCount: 4, barcode: '8901201015040' },
    ],
  },
  {
    id: 'prod_boys_forest_sweatshirt',
    itemCode: 'TBM-KID-006',
    name: 'Junior Forest Panel Fleece Set',
    category: 'Crewneck Sweatshirts',
    gender: 'boys',
    ageGroup: 'kids',
    // [PARAGRAPH] Product description text
    fabric: '320 GSM Soft Brushed Organic Cotton Fleece',
    fit: 'Easy Play Street Fit',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 1499,
    priceInRupees: 1199,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.05.04_AM__1__1e4209eb.jpeg',
    modelPhoto: '/src/assets/images/model_kids_boy_1797087515784.jpg',
    sizes: [
      { size: '4-5Y', color: 'Forest Emerald', stockCount: 8, barcode: '8901201016016' },
      { size: '6-7Y', color: 'Forest Emerald', stockCount: 7, barcode: '8901201016023' },
    ],
  },
  {
    id: 'prod_linen_shirt',
    itemCode: 'KL-LIN-007',
    name: 'Sage Organic Linen Shirt',
    category: 'Linen Shirts',
    gender: 'men',
    ageGroup: 'adult',
    // [PARAGRAPH] Product description text
    fabric: '100% European Flax Linen (165 GSM)',
    fit: 'Relaxed Editorial',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 1899,
    priceInRupees: 1499,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/src/assets/images/product_linen_shirt_1796885465635.jpg',
    modelPhoto: '/src/assets/images/model_men_linen_1797087515727.jpg',
    sizes: [
      { size: 'S', color: 'Sage', stockCount: 6, barcode: '8901201001011' },
      { size: 'M', color: 'Sage', stockCount: 9, barcode: '8901201001028' },
      { size: 'L', color: 'Sage', stockCount: 5, barcode: '8901201001035' },
      { size: 'XL', color: 'Sage', stockCount: 3, barcode: '8901201001042' },
    ],
  },
  {
    id: 'prod_summer_kurti',
    itemCode: 'KL-KUR-008',
    name: 'Dusty Rose Handloom Kurti',
    category: 'Summer Kurtis',
    gender: 'women',
    ageGroup: 'adult',
    // [PARAGRAPH] Product description text
    fabric: 'Handloom Mulmul Cotton with Tonal Embroidery',
    fit: 'Straight A-Line',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 1699,
    priceInRupees: 1349,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/src/assets/images/product_summer_kurti_1796885467925.jpg',
    modelPhoto: '/src/assets/images/model_women_kurti_1797087514038.jpg',
    sizes: [
      { size: 'S', color: 'Dusty Rose', stockCount: 5, barcode: '8901201003015' },
      { size: 'M', color: 'Dusty Rose', stockCount: 7, barcode: '8901201003022' },
      { size: 'L', color: 'Dusty Rose', stockCount: 4, barcode: '8901201003039' },
      { size: 'XL', color: 'Dusty Rose', stockCount: 3, barcode: '8901201003046' },
    ],
  },
  {
    id: 'prod_graphic_tee',
    itemCode: 'KL-TEE-009',
    name: 'Botanical Oversized Tee',
    category: 'Graphic Tees',
    gender: 'unisex',
    ageGroup: 'teens',
    // [PARAGRAPH] Product description text
    fabric: '240 GSM Combed Ring-Spun Cotton',
    fit: 'Drop-Shoulder Oversized',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 1099,
    priceInRupees: 899,
    taxPercent: 5,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/src/assets/images/product_graphic_tee_1796885467688.jpg',
    modelPhoto: '/src/assets/images/model_teens_streetwear_1797087514908.jpg',
    sizes: [
      { size: 'S', color: 'Warm Sand', stockCount: 8, barcode: '8901201002018' },
      { size: 'M', color: 'Warm Sand', stockCount: 11, barcode: '8901201002025' },
      { size: 'L', color: 'Warm Sand', stockCount: 4, barcode: '8901201002032' },
      { size: 'XL', color: 'Warm Sand', stockCount: 3, barcode: '8901201002049' },
    ],
  },
  {
    id: 'prod_denim_trousers',
    itemCode: 'KL-DNM-010',
    name: 'Raw Indigo Straight Denim',
    category: 'Denim',
    gender: 'men',
    ageGroup: 'adult',
    // [PARAGRAPH] Product description text
    fabric: '12.5 oz Selvedge Organic Denim',
    fit: 'Classic Straight Leg',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 2499,
    priceInRupees: 1999,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/src/assets/images/product_denim_trousers_1796885467533.jpg',
    modelPhoto: '/src/assets/images/model_men_linen_1797087515727.jpg',
    sizes: [
      { size: 'S', color: 'Raw Indigo', stockCount: 4, barcode: '8901201004005' },
      { size: 'M', color: 'Raw Indigo', stockCount: 6, barcode: '8901201004012' },
      { size: 'L', color: 'Raw Indigo', stockCount: 5, barcode: '8901201004029' },
      { size: 'XL', color: 'Raw Indigo', stockCount: 3, barcode: '8901201004036' },
    ],
  },
  {
    id: 'prod_pleated_trousers',
    itemCode: 'KL-TRS-011',
    name: 'Oatmeal Pleated Trousers',
    category: 'Pleated Trousers',
    gender: 'women',
    ageGroup: 'adult',
    // [PARAGRAPH] Product description text
    fabric: 'Tencel Linen Twill Blend',
    fit: 'High-Rise Double Pleat',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 2199,
    priceInRupees: 1749,
    taxPercent: 12,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/src/assets/images/product_denim_trousers_1796885467533.jpg',
    modelPhoto: '/src/assets/images/model_women_kurti_1797087514038.jpg',
    sizes: [
      { size: 'S', color: 'Oatmeal', stockCount: 4, barcode: '8901201005002' },
      { size: 'M', color: 'Oatmeal', stockCount: 5, barcode: '8901201005019' },
      { size: 'L', color: 'Oatmeal', stockCount: 4, barcode: '8901201005026' },
    ],
  },
  {
    id: 'prod_kids_coord',
    itemCode: 'KL-KID-012',
    name: 'Lavender Muslin Girl Set',
    category: 'Co-ord Sets',
    gender: 'girls',
    ageGroup: 'kids',
    // [PARAGRAPH] Product description text
    fabric: 'Double-Gauze Organic Cotton Muslin',
    fit: 'Breezy Play Fit',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 1199,
    priceInRupees: 949,
    taxPercent: 5,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/src/assets/images/product_kids_coord_1796885469078.jpg',
    modelPhoto: '/src/assets/images/model_kids_girl_1797087516736.jpg',
    sizes: [
      { size: '2-3Y', color: 'Muted Lavender', stockCount: 5, barcode: '8901201006009' },
      { size: '4-5Y', color: 'Muted Lavender', stockCount: 7, barcode: '8901201006016' },
      { size: '6-7Y', color: 'Muted Lavender', stockCount: 6, barcode: '8901201006023' },
    ],
  },
  {
    id: 'prod_toddler_coord',
    itemCode: 'KL-TOD-013',
    name: 'Toddler Cloud Fleece & Muslin Set',
    category: 'Co-ord Sets',
    gender: 'boys',
    ageGroup: 'toddler',
    // [PARAGRAPH] Product description text
    fabric: 'GOTS Certified Soft Cotton Gauze & Fleece',
    fit: 'Gentle Elastic Waist',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 999,
    priceInRupees: 799,
    taxPercent: 5,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/src/assets/images/product_kids_coord_1796885469078.jpg',
    modelPhoto: '/src/assets/images/model_kids_boy_1797087515784.jpg',
    sizes: [
      { size: '2-3Y', color: 'Cloud & Forest', stockCount: 8, barcode: '8901201007013' },
      { size: '4-5Y', color: 'Cloud & Forest', stockCount: 5, barcode: '8901201007020' },
    ],
  },
  {
    id: 'prod_canvas_tote',
    itemCode: 'KL-ACC-014',
    name: 'Heavyweight Atelier Tote',
    category: 'Accessories',
    gender: 'women',
    ageGroup: 'adult',
    // [PARAGRAPH] Product description text
    fabric: '16 oz Unbleached Duck Canvas',
    fit: 'Structured Carryall',
    // [PRICE RATE] Price in Indian Rupees
    mrpInRupees: 699,
    priceInRupees: 549,
    taxPercent: 5,
    // [PICTURE] Product photo & AI Model display photo
    photo: '/src/assets/images/boutique_hero_lookbook_1796885465776.jpg',
    modelPhoto: '/src/assets/images/model_women_hoodie_1797087514825.jpg',
    sizes: [
      { size: 'One Size', color: 'Ecru Canvas', stockCount: 14, barcode: '8901201008010' },
    ],
  },
];
