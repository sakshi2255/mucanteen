import type {
  Canteen,
  MenuCategory,
  MenuItem,
  Promotion,
  UserProfile,
  Revenue,
  PaymentHistory,
} from '../models/types';

const nowIso = new Date().toISOString();

export const INITIAL_CANTEENS: Canteen[] = [
  {
    canteen_id: 'canteen_main_1_teatime',
    name: 'Tea Time (Main Building)',
    building_id: 'bldg_main',
    floor: 1,
    token_prefix: 'T',
    canteen_type: 'common',
    operator_ids: ['op_main_1_teatime'],
    email: 'teatime.main1@marwadiuniversity.ac.in',
    phone: '+91 98765 43218',
    is_open: true,
    acceptance_mode: 'manual',
    operating_hours: '08:00 AM - 06:00 PM',
    summary: 'Tea, Coffee, Cold Coffee, Shakes, Puffs, Thepla, Thep-Wrap, Sandwiches, Pizza & Oats',
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    canteen_id: 'canteen_main_1_stationary',
    name: 'Shree Hari Fastfood (Stationary Side)',
    building_id: 'bldg_main',
    floor: 1,
    token_prefix: 'S',
    canteen_type: 'common',
    operator_ids: ['op_main_1_stationary'],
    email: 'shreehari.stationary@marwadiuniversity.ac.in',
    phone: '+91 98765 43217',
    is_open: true,
    acceptance_mode: 'manual',
    operating_hours: '08:00 AM - 06:00 PM',
    summary: 'Sandwich, Dabeli, Vadapav, Puff, Garlic Bread, Pizza & Maggi',
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    canteen_id: 'canteen_main_4',
    name: 'Lalaji Snacks (Floor 4)',
    building_id: 'bldg_main',
    floor: 4,
    token_prefix: 'L',
    canteen_type: 'common',
    operator_ids: ['op_main_4'],
    email: 'lalaji.floor4@marwadiuniversity.ac.in',
    phone: '+91 98765 43214',
    is_open: true,
    acceptance_mode: 'manual',
    operating_hours: '08:00 AM - 06:00 PM',
    summary: 'Vada Pav, Dabeli, Chaat, Sandwiches, Frankies, Burgers & Maggi',
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    canteen_id: 'canteen_main_5',
    name: 'Lalaji Snacks (Floor 5)',
    building_id: 'bldg_main',
    floor: 5,
    token_prefix: 'M',
    canteen_type: 'common',
    operator_ids: ['op_main_5'],
    email: 'lalaji.floor5@marwadiuniversity.ac.in',
    phone: '+91 98765 43215',
    is_open: true,
    acceptance_mode: 'manual',
    operating_hours: '08:00 AM - 06:00 PM',
    summary: 'Vada Pav, Dabeli, Chaat, Sandwiches, Frankies, Burgers & Maggi',
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    canteen_id: 'canteen_main_6',
    name: 'Shri Hari Jalaram Canteen',
    building_id: 'bldg_main',
    floor: 6,
    token_prefix: 'J',
    canteen_type: 'common',
    operator_ids: ['op_main_6'],
    email: 'jalaram.canteen@marwadiuniversity.ac.in',
    phone: '+91 98765 43216',
    is_open: true,
    acceptance_mode: 'manual',
    operating_hours: '08:00 AM - 06:00 PM',
    summary: 'Snacks, Bhakhri, Thepla, Maggie, Farali & Drinks',
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    canteen_id: 'canteen_faculty_3',
    name: 'Faculty Canteen (Floor 3)',
    building_id: 'bldg_main',
    floor: 3,
    token_prefix: 'D',
    canteen_type: 'faculty_only',
    operator_ids: ['op_faculty'],
    email: 'faculty.dining@marwadiuniversity.ac.in',
    phone: '+91 98765 43213',
    is_open: true,
    acceptance_mode: 'manual',
    operating_hours: '09:00 AM - 05:00 PM',
    summary: 'Executive dining for faculty & staff members',
    is_active: true,
    created_at: nowIso,
    updated_at: nowIso,
  },
];

export const INITIAL_PROMOTIONS: Promotion[] = [
  {
    promotion_id: 'promo_teatime_1',
    title: 'Tea Time Chill: Cold Coffee & Freakshakes',
    subtitle: 'Davidoff Cold Coffee, Thep-Wraps & Puffs on Floor 1',
    tag: 'POPULAR PICK',
    discount_code: 'TEATIME10',
    discount_percent: 10,
    image_key: 'coldcoffee',
    is_active: true,
  },
  {
    promotion_id: 'promo_shreehari_1',
    title: 'Stationary Side Cravings: Pizzas & Puffs',
    subtitle: 'Fresh sandwiches, loaded Maggi & Vadapav at Shree Hari Fastfood',
    tag: 'NEW MENU',
    discount_code: 'SHREEHARI10',
    discount_percent: 10,
    image_key: 'pizza',
    is_active: true,
  },
  {
    promotion_id: 'promo_jalaram_1',
    title: '6th Floor Special: Samosa Chaat & Chai',
    subtitle: 'Fresh Gujarati snacks at Shri Hari Jalaram Canteen',
    tag: 'POPULAR PICK',
    discount_code: 'JALARAM10',
    discount_percent: 10,
    image_key: 'samosa',
    is_active: true,
  },
  {
    promotion_id: 'promo_lalaji_2',
    title: 'Lalaji Snacks Break-Time Combo',
    subtitle: 'Jumbo Vada Pav, Sandwiches & Frankies on Floors 4 & 5',
    tag: "TODAY'S SPECIAL",
    discount_code: 'LALAJI15',
    discount_percent: 15,
    image_key: 'sandwich',
    is_active: true,
  },
];

export const INITIAL_CATEGORIES: MenuCategory[] = [
  { menu_category_id: 'all', category_name: 'All Items', description: 'Explore full menu', sort_order: 0, is_active: true },
  { menu_category_id: 'cat_coffee', category_name: 'Coffee', description: 'Hot tea and coffee varieties', sort_order: 1, is_active: true },
  { menu_category_id: 'cat_cold_coffee', category_name: 'Cold Coffee', description: 'Chilled blended cold coffees', sort_order: 2, is_active: true },
  { menu_category_id: 'cat_shakes', category_name: 'Shakes', description: 'Thick milkshakes and freakshakes', sort_order: 3, is_active: true },
  { menu_category_id: 'cat_snacks', category_name: 'Snacks', description: 'Samosas, dhokla, ghughara, bhel & quick bites', sort_order: 4, is_active: true },
  { menu_category_id: 'cat_chaat', category_name: 'Chaat', description: 'Pani puri, sev puri, dahi puri & chaat', sort_order: 5, is_active: true },
  { menu_category_id: 'cat_pani_puri', category_name: 'Pani-Puri', description: 'Crispy pani-puri served with chilled water', sort_order: 6, is_active: true },
  { menu_category_id: 'cat_vadapav', category_name: 'Vadapav', description: 'Classic and loaded vada pav varieties', sort_order: 7, is_active: true },
  { menu_category_id: 'cat_dabeli', category_name: 'Dabeli', description: 'Kutchi and flavoured dabeli varieties', sort_order: 8, is_active: true },
  { menu_category_id: 'cat_puff', category_name: 'Puff', description: 'Veg, Punjabi and Chinese baked puffs', sort_order: 9, is_active: true },
  { menu_category_id: 'cat_sandwich', category_name: 'Sandwich', description: 'Grilled, cheese and loaded sandwiches', sort_order: 10, is_active: true },
  { menu_category_id: 'cat_sandwiches', category_name: 'Sandwiches', description: 'Grilled, cheese and loaded sandwiches', sort_order: 11, is_active: true },
  { menu_category_id: 'cat_frankie', category_name: 'Frankie', description: 'Hot stuffed frankie rolls', sort_order: 12, is_active: true },
  { menu_category_id: 'cat_thepla', category_name: 'Thepla', description: 'Fresh Gujarati methi thepla varieties', sort_order: 13, is_active: true },
  { menu_category_id: 'cat_thep_wrap', category_name: 'Thep-Wrap', description: 'Stuffed fusion thepla wraps', sort_order: 14, is_active: true },
  { menu_category_id: 'cat_bhakhri', category_name: 'Bhakhri', description: 'Crispy roasted masala bhakhri varieties', sort_order: 15, is_active: true },
  { menu_category_id: 'cat_garlic_bread', category_name: 'Garlic Bread', description: 'Cheesy toasted garlic bread and buns', sort_order: 16, is_active: true },
  { menu_category_id: 'cat_pizza', category_name: 'Pizza', description: 'Freshly baked pizzas', sort_order: 17, is_active: true },
  { menu_category_id: 'cat_burger_buns', category_name: 'Burger & Buns', description: 'Burgers and hot-dogs', sort_order: 18, is_active: true },
  { menu_category_id: 'cat_maggi', category_name: 'Maggi', description: 'Hot masala, butter and cheese Maggi bowls', sort_order: 19, is_active: true },
  { menu_category_id: 'cat_maggie', category_name: 'Maggie', description: 'Hot masala, butter and cheese Maggie bowls', sort_order: 20, is_active: true },
  { menu_category_id: 'cat_idli', category_name: 'Idli', description: 'Steamed and fried idli dishes', sort_order: 21, is_active: true },
  { menu_category_id: 'cat_farali', category_name: 'Farali', description: 'Fasting-friendly farali snacks', sort_order: 22, is_active: true },
  { menu_category_id: 'cat_something_healthy', category_name: 'Something Healthy', description: 'Mix kathod and wholesome bowls', sort_order: 23, is_active: true },
  { menu_category_id: 'cat_oats', category_name: 'Oats', description: 'Warm masala and vegetable oats', sort_order: 24, is_active: true },
  { menu_category_id: 'cat_meals', category_name: 'Thali & Meals', description: 'Wholesome lunchtime thalis', sort_order: 25, is_active: true },
  { menu_category_id: 'cat_drinks', category_name: 'Drinks', description: 'Tea, coffee, lassi, buttermilk, cold drinks & packaged items', sort_order: 26, is_active: true },
];

const buildItem = (
  id: string,
  canteenId: string,
  categoryId: string,
  name: string,
  price: number,
  description: string,
  placeholderKey: string,
  isPopular = false,
  isRecommended = false
): MenuItem => ({
  menu_item_id: id,
  menu_category_id: categoryId,
  canteen_id: canteenId,
  item_name: name,
  description,
  price,
  is_veg: true,
  is_popular: isPopular,
  is_recommended: isRecommended,
  placeholder_key: placeholderKey,
  image_url: null,
  is_available: true,
  is_active: true,
  created_at: nowIso,
  updated_at: nowIso,
});

const buildLalajiMenu = (canteenId: string, prefix: string): MenuItem[] => [
  // Vadapav
  buildItem(`item_${prefix}_jumbo_vada_pav`, canteenId, 'cat_vadapav', 'Jumbo Vada Pav', 30, 'Fresh jumbo spiced potato vada in soft pav with chutneys', 'snacks', true, true),
  buildItem(`item_${prefix}_schezwan_vada_pav`, canteenId, 'cat_vadapav', 'Schezwan Vada Pav', 40, 'Spicy schezwan chutney vada pav', 'snacks'),
  buildItem(`item_${prefix}_mayo_vada_pav`, canteenId, 'cat_vadapav', 'Mayo Vada Pav', 40, 'Creamy mayonnaise vada pav', 'snacks'),
  buildItem(`item_${prefix}_tandoori_vada_pav`, canteenId, 'cat_vadapav', 'Tandoori Vada Pav', 40, 'Smoky tandoori sauce vada pav', 'snacks'),
  buildItem(`item_${prefix}_cheese_vada_pav`, canteenId, 'cat_vadapav', 'Cheese Vada Pav', 50, 'Vada pav loaded with grated cheese', 'snacks', true),

  // Dabeli
  buildItem(`item_${prefix}_dabeli`, canteenId, 'cat_dabeli', 'Dabeli', 30, 'Kutchi spiced potato stuffed pav with peanuts & sev', 'snacks', true),

  // Snacks
  buildItem(`item_${prefix}_cheese_pav`, canteenId, 'cat_snacks', 'Cheese Pav', 30, 'Toasted buttered pav stuffed with cheese', 'snacks'),
  buildItem(`item_${prefix}_mirchi_bhajji`, canteenId, 'cat_snacks', 'Mirchi Bhajji', 40, 'Hot crispy stuffed chilli fritters', 'snacks'),
  buildItem(`item_${prefix}_ghughara`, canteenId, 'cat_snacks', 'Ghughara', 30, 'Crispy stuffed spiced ghughara with chutneys', 'snacks'),
  buildItem(`item_${prefix}_cheese_ghughara`, canteenId, 'cat_snacks', 'Cheese Ghughara', 50, 'Crispy ghughara topped with melted cheese', 'snacks'),
  buildItem(`item_${prefix}_mayo_ghughara`, canteenId, 'cat_snacks', 'Mayo Ghughara', 40, 'Crispy ghughara drizzled with creamy mayo', 'snacks'),
  buildItem(`item_${prefix}_bread_butter`, canteenId, 'cat_snacks', 'Bread Butter', 30, 'Fresh soft bread slices with butter', 'sandwich'),
  buildItem(`item_${prefix}_jam_bread`, canteenId, 'cat_snacks', 'Jam Bread', 30, 'Fresh bread slices with mixed fruit jam', 'sandwich'),
  buildItem(`item_${prefix}_dal_pakwan`, canteenId, 'cat_snacks', 'Dal Pakwan', 40, 'Crispy fried pakwan served with spiced chana dal', 'snacks'),
  buildItem(`item_${prefix}_mix_cheese_fries`, canteenId, 'cat_snacks', 'Mix Cheese French Fries', 100, 'Crispy golden fries loaded with cheese & sauces', 'snacks', true),

  // Chaat
  buildItem(`item_${prefix}_pani_puri`, canteenId, 'cat_chaat', 'Pani Puri', 20, 'Crispy puris with spiced potato & chilled tangy water', 'snacks', true),
  buildItem(`item_${prefix}_sev_puri`, canteenId, 'cat_chaat', 'Sev Puri', 30, 'Flat puris loaded with potato, chutneys & sev', 'snacks'),
  buildItem(`item_${prefix}_dahi_puri`, canteenId, 'cat_chaat', 'Dahi Puri', 30, 'Crisp puris topped with chilled curd & chutneys', 'snacks'),
  buildItem(`item_${prefix}_mayo_bhel`, canteenId, 'cat_chaat', 'Mayo Bhel', 30, 'Crunchy bhel tossed with creamy mayonnaise & sev', 'snacks'),
  buildItem(`item_${prefix}_samosa_chaat`, canteenId, 'cat_chaat', 'Samosa Chaat', 40, 'Crushed samosa with ragda, chutneys & sev', 'samosa'),
  buildItem(`item_${prefix}_mix_samosa_chaat`, canteenId, 'cat_chaat', 'Mix Samosa Chaat', 50, 'Loaded mix samosa chaat with chutneys & sev', 'samosa', true),
  buildItem(`item_${prefix}_wafer_chaat`, canteenId, 'cat_chaat', 'Wafer Chaat', 50, 'Crispy potato wafers tossed with chaat masala & chutneys', 'snacks'),
  buildItem(`item_${prefix}_mix_wafer_chaat`, canteenId, 'cat_chaat', 'Mix Wafer Chaat', 60, 'Loaded mix wafer chaat with veggies, chutneys & sev', 'snacks'),
  buildItem(`item_${prefix}_kurkure_chaat`, canteenId, 'cat_chaat', 'Kurkure Chaat', 50, 'Crunchy Kurkure tossed with onion, tomato, lemon & chutneys', 'snacks', true),

  // Sandwiches
  buildItem(`item_${prefix}_cheese_chilli_sw`, canteenId, 'cat_sandwiches', 'Cheese Chilli Sandwich', 50, 'Grilled cheese & green chilli sandwich', 'sandwich', true),
  buildItem(`item_${prefix}_tandoori_sw`, canteenId, 'cat_sandwiches', 'Tandoori Sandwich', 50, 'Smoky tandoori mayo vegetable grilled sandwich', 'sandwich'),
  buildItem(`item_${prefix}_periperi_sw`, canteenId, 'cat_sandwiches', 'Peri Peri Sandwich', 50, 'Spicy peri-peri seasoned grilled sandwich', 'sandwich'),
  buildItem(`item_${prefix}_cheese_grill_sw`, canteenId, 'cat_sandwiches', 'Cheese Grill Sandwich', 50, 'Classic crispy grilled cheese sandwich', 'sandwich', true),
  buildItem(`item_${prefix}_veg_cheese_sw`, canteenId, 'cat_sandwiches', 'Veg Cheese Sandwich', 50, 'Fresh vegetable & cheese sandwich', 'sandwich'),
  buildItem(`item_${prefix}_choco_cheese_sw`, canteenId, 'cat_sandwiches', 'Chocolate Cheese Sandwich', 50, 'Sweet grilled chocolate & cheese sandwich', 'sandwich'),
  buildItem(`item_${prefix}_schezwan_sw`, canteenId, 'cat_sandwiches', 'Schezwan Sandwich', 50, 'Spicy schezwan grilled veg sandwich', 'sandwich'),
  buildItem(`item_${prefix}_punjabi_sw`, canteenId, 'cat_sandwiches', 'Punjabi Sandwich', 80, 'Loaded Punjabi-style spiced grilled sandwich', 'sandwich'),
  buildItem(`item_${prefix}_bahubali_sw`, canteenId, 'cat_sandwiches', 'Bahubali Sandwich', 100, 'Jumbo multi-layered loaded grilled sandwich', 'sandwich', true, true),
  buildItem(`item_${prefix}_paneer_tandoori_sw`, canteenId, 'cat_sandwiches', 'Paneer Tandoori Sandwich', 120, 'Grilled sandwich stuffed with tandoori paneer & cheese', 'sandwich', true),

  // Frankie
  buildItem(`item_${prefix}_cheese_frankie`, canteenId, 'cat_frankie', 'Cheese Frankie', 50, 'Warm wrap stuffed with spiced potato & cheese', 'snacks', true),
  buildItem(`item_${prefix}_schezwan_frankie`, canteenId, 'cat_frankie', 'Schezwan Frankie', 60, 'Spicy schezwan veg frankie roll', 'snacks'),
  buildItem(`item_${prefix}_periperi_frankie`, canteenId, 'cat_frankie', 'Peri Peri Frankie', 60, 'Zesty peri-peri masala frankie roll', 'snacks'),
  buildItem(`item_${prefix}_tandoori_frankie`, canteenId, 'cat_frankie', 'Tandoori Frankie', 60, 'Smoky tandoori sauce frankie roll', 'snacks'),
  buildItem(`item_${prefix}_paneer_frankie`, canteenId, 'cat_frankie', 'Paneer Frankie', 80, 'Loaded spiced paneer frankie roll', 'snacks', true),

  // Burger & Buns / Garlic Bread / Pizza
  buildItem(`item_${prefix}_cheese_burger`, canteenId, 'cat_burger_buns', 'Cheese Burger', 60, 'Crispy veg patty burger with melted cheese', 'burger', true),
  buildItem(`item_${prefix}_cheese_garlic_bread`, canteenId, 'cat_garlic_bread', 'Cheese Garlic Bread', 60, 'Toasted garlic bread topped with melted cheese', 'pizza'),
  buildItem(`item_${prefix}_cheese_garlic_bun`, canteenId, 'cat_garlic_bread', 'Cheese Garlic Bun', 50, 'Soft garlic butter bun baked with cheese', 'pizza'),
  buildItem(`item_${prefix}_pizza_kulcha`, canteenId, 'cat_pizza', 'Pizza Kulcha', 80, 'Soft kulcha topped with pizza sauce, veggies & cheese', 'pizza', true),

  // Maggi
  buildItem(`item_${prefix}_maggi_masala`, canteenId, 'cat_maggi', 'Maggi Masala', 40, 'Classic hot masala Maggi noodles', 'snacks', true),
  buildItem(`item_${prefix}_veg_maggi`, canteenId, 'cat_maggi', 'Veg Maggi', 50, 'Masala Maggi cooked with fresh vegetables', 'snacks'),
  buildItem(`item_${prefix}_cheese_maggi`, canteenId, 'cat_maggi', 'Cheese Maggi', 60, 'Creamy masala Maggi topped with grated cheese', 'snacks', true),

  // Drinks & Packaged Items
  buildItem(`item_${prefix}_buttermilk`, canteenId, 'cat_drinks', 'Buttermilk', 10, 'Chilled spiced masala chaas', 'coldcoffee', true),
  buildItem(`item_${prefix}_colddrinks`, canteenId, 'cat_drinks', 'Cold Drinks (MRP)', 20, 'Chilled soft drinks (charged as per MRP)', 'coldcoffee'),
  buildItem(`item_${prefix}_wafers`, canteenId, 'cat_drinks', 'Wafers (MRP)', 20, 'Packaged crispy wafers (charged as per MRP)', 'snacks'),
  buildItem(`item_${prefix}_chocolates`, canteenId, 'cat_drinks', 'Chocolates (MRP)', 20, 'Assorted chocolates (charged as per MRP)', 'snacks'),
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // ============================
  // Main Building 1st Floor — Tea Time
  // ============================
  // Coffee (Tea & Hot Coffee)
  buildItem('item_tt1_trad_tea_half', 'canteen_main_1_teatime', 'cat_coffee', 'Traditional Tea (Half)', 12, 'Fresh brewed traditional campus chai (half cup)', 'chai', true, true),
  buildItem('item_tt1_trad_tea_full', 'canteen_main_1_teatime', 'cat_coffee', 'Traditional Tea (Full)', 24, 'Fresh brewed traditional campus chai (full cup)', 'chai', true),
  buildItem('item_tt1_bourn_tea_half', 'canteen_main_1_teatime', 'cat_coffee', 'Bourn Tea (Half)', 20, 'Warm chocolate-flavoured bourn tea (half cup)', 'chai'),
  buildItem('item_tt1_bourn_tea_full', 'canteen_main_1_teatime', 'cat_coffee', 'Bourn Tea (Full)', 40, 'Warm chocolate-flavoured bourn tea (full cup)', 'chai'),
  buildItem('item_tt1_hot_coffee_half', 'canteen_main_1_teatime', 'cat_coffee', 'Hot Coffee (Half)', 20, 'Steaming brewed milk coffee (half cup)', 'chai', true),
  buildItem('item_tt1_hot_coffee_full', 'canteen_main_1_teatime', 'cat_coffee', 'Hot Coffee (Full)', 40, 'Steaming brewed milk coffee (full cup)', 'chai'),
  buildItem('item_tt1_black_coffee', 'canteen_main_1_teatime', 'cat_coffee', 'Black Coffee', 40, 'Strong freshly brewed hot black coffee', 'chai'),

  // Cold Coffee
  buildItem('item_tt1_cc_classic', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Classic Cold Coffee', 70, 'Chilled creamy classic blended cold coffee', 'coldcoffee', true, true),
  buildItem('item_tt1_cc_classic_choco', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Classic Cold Coffee with Chocolate', 80, 'Chilled classic cold coffee topped with rich chocolate', 'coldcoffee'),
  buildItem('item_tt1_cc_classic_icecream', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Classic Cold Coffee with Ice-Cream', 80, 'Chilled classic cold coffee topped with vanilla ice-cream', 'coldcoffee', true),
  buildItem('item_tt1_cc_blueberry_mocha', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Blueberry Chocolate Mocha', 80, 'Cold coffee blended with blueberry & chocolate mocha notes', 'coldcoffee'),
  buildItem('item_tt1_cc_double_mocha', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Double Chocolate Mocha', 80, 'Rich double chocolate blended cold coffee mocha', 'coldcoffee'),
  buildItem('item_tt1_cc_classic_mocha', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Classic Mocha', 80, 'Smooth espresso and chocolate chilled mocha', 'coldcoffee'),
  buildItem('item_tt1_cc_french_roast', 'canteen_main_1_teatime', 'cat_cold_coffee', 'French Roast Cold Coffee', 80, 'Bold French roast aromatic chilled coffee', 'coldcoffee'),
  buildItem('item_tt1_cc_hazelnut', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Hazelnut Cold Coffee', 80, 'Nutty roasted hazelnut blended cold coffee', 'coldcoffee', true),
  buildItem('item_tt1_cc_irish', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Irish Cold Coffee', 80, 'Smooth Irish-cream flavoured chilled cold coffee', 'coldcoffee'),
  buildItem('item_tt1_cc_brazilian_roast', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Brazilian Roast Cold Coffee', 80, 'Full-bodied Brazilian roast chilled coffee', 'coldcoffee'),
  buildItem('item_tt1_cc_davidoff', 'canteen_main_1_teatime', 'cat_cold_coffee', 'Davidoff Premium Cold Coffee', 90, 'Signature chilled coffee crafted with Davidoff roast', 'coldcoffee', true, true),

  // Shakes
  buildItem('item_tt1_shake_cold_bournvita', 'canteen_main_1_teatime', 'cat_shakes', 'Cold Bournvita', 70, 'Chilled creamy chocolate malt Bournvita drink', 'coldcoffee'),
  buildItem('item_tt1_shake_double_vita', 'canteen_main_1_teatime', 'cat_shakes', 'Double Vita Shake', 70, 'Extra-rich chilled malt milk shake', 'coldcoffee'),
  buildItem('item_tt1_shake_chocolate', 'canteen_main_1_teatime', 'cat_shakes', 'Chocolate Shake', 80, 'Thick creamy chilled chocolate milkshake', 'coldcoffee', true),
  buildItem('item_tt1_shake_butterscotch', 'canteen_main_1_teatime', 'cat_shakes', 'Butterscotch Shake', 80, 'Sweet buttery caramel crunch milkshake', 'coldcoffee'),
  buildItem('item_tt1_shake_strawberry', 'canteen_main_1_teatime', 'cat_shakes', 'Strawberry Shake', 80, 'Chilled sweet strawberry milkshake', 'coldcoffee'),
  buildItem('item_tt1_shake_mango', 'canteen_main_1_teatime', 'cat_shakes', 'Mango Shake', 80, 'Thick luscious chilled mango milkshake', 'coldcoffee'),
  buildItem('item_tt1_shake_kitkat', 'canteen_main_1_teatime', 'cat_shakes', 'Kit-Kat Shake', 90, 'Crunchy Kit-Kat wafer blended thick chocolate shake', 'coldcoffee', true),
  buildItem('item_tt1_shake_oreo', 'canteen_main_1_teatime', 'cat_shakes', 'Oreo Shake', 90, 'Creamy chilled Oreo cookie blended milkshake', 'coldcoffee', true),
  buildItem('item_tt1_shake_oreo_freak', 'canteen_main_1_teatime', 'cat_shakes', 'Oreo Freakshake', 120, 'Loaded indulgent Oreo freakshake with toppings', 'coldcoffee', true),
  buildItem('item_tt1_shake_brownie_freak', 'canteen_main_1_teatime', 'cat_shakes', 'Choco-Brownie Freakshake', 100, 'Decadent chocolate brownie blended freakshake', 'coldcoffee'),
  buildItem('item_tt1_shake_kitkat_freak', 'canteen_main_1_teatime', 'cat_shakes', 'KitKat Freakshake', 120, 'Overloaded crunchy KitKat freakshake', 'coldcoffee'),
  buildItem('item_tt1_shake_nutella_freak', 'canteen_main_1_teatime', 'cat_shakes', 'Nutella Freakshake', 120, 'Rich hazelnut Nutella indulgent freakshake', 'coldcoffee', true, true),
  buildItem('item_tt1_shake_chocochip_freak', 'canteen_main_1_teatime', 'cat_shakes', 'Choco Chip Freakshake', 120, 'Thick chocolate chip loaded freakshake', 'coldcoffee'),

  // Maggie
  buildItem('item_tt1_masala_maggi', 'canteen_main_1_teatime', 'cat_maggie', 'Masala Maggi', 40, 'Classic piping hot masala Maggi noodles', 'snacks', true),
  buildItem('item_tt1_cheese_maggi', 'canteen_main_1_teatime', 'cat_maggie', 'Cheese Maggi', 60, 'Creamy masala Maggi topped with grated cheese', 'snacks', true),
  buildItem('item_tt1_veg_cheese_maggi', 'canteen_main_1_teatime', 'cat_maggie', 'Veg-Cheese Maggi', 70, 'Fresh vegetable masala Maggi loaded with cheese', 'snacks'),
  buildItem('item_tt1_cheese_burst_maggi', 'canteen_main_1_teatime', 'cat_maggie', 'Cheese Burst Maggi', 80, 'Extra-cheesy indulgent cheese burst Maggi bowl', 'snacks', true, true),

  // Idli
  buildItem('item_tt1_idli_chutney', 'canteen_main_1_teatime', 'cat_idli', 'Idli Chutney', 40, 'Soft steamed idlis served with fresh chutney', 'idli'),
  buildItem('item_tt1_fried_idli', 'canteen_main_1_teatime', 'cat_idli', 'Fried Idli', 50, 'Crispy tossed masala fried idli bites', 'idli', true),

  // Pani-Puri
  buildItem('item_tt1_pani_puri', 'canteen_main_1_teatime', 'cat_pani_puri', 'Pani-Puri (6 Pcs)', 30, 'Six crispy puris with spiced filling & chilled tangy water', 'snacks', true),

  // Snacks & Drinks
  buildItem('item_tt1_dal_pakvan', 'canteen_main_1_teatime', 'cat_snacks', 'Dal Pakvan', 40, 'Crispy pakvan served with spiced chana dal & chutneys', 'snacks'),
  buildItem('item_tt1_extra_dip', 'canteen_main_1_teatime', 'cat_snacks', 'Extra Dip', 20, 'Additional side dip portion', 'snacks'),
  buildItem('item_tt1_buttermilk', 'canteen_main_1_teatime', 'cat_drinks', 'Butter Milk', 20, 'Chilled spiced masala buttermilk', 'coldcoffee'),
  buildItem('item_tt1_cold_drink', 'canteen_main_1_teatime', 'cat_drinks', 'Cold Drink (MRP)', 20, 'Chilled soft drink bottle/can (charged as per MRP)', 'coldcoffee'),

  // Puff — Veg
  buildItem('item_tt1_puff_veg_simple', 'canteen_main_1_teatime', 'cat_puff', 'Simple Veg Puff', 20, 'Classic crispy flaky baked vegetable puff', 'snacks', true, true),
  buildItem('item_tt1_puff_veg_cheese', 'canteen_main_1_teatime', 'cat_puff', 'Veg Cheese Puff', 45, 'Flaky veg puff loaded with melted cheese', 'snacks', true),
  buildItem('item_tt1_puff_veg_tandoori', 'canteen_main_1_teatime', 'cat_puff', 'Veg Tandoori Puff', 40, 'Crispy veg puff finished with smoky tandoori sauce', 'snacks'),
  buildItem('item_tt1_puff_veg_mexican', 'canteen_main_1_teatime', 'cat_puff', 'Veg Mexican Puff', 60, 'Zesty Mexican-style seasoned vegetable puff', 'snacks'),
  buildItem('item_tt1_puff_veg_tandoori_cp', 'canteen_main_1_teatime', 'cat_puff', 'Tandoori Cheese Paneer Puff', 70, 'Veg puff topped with tandoori sauce, paneer & cheese', 'snacks', true),
  buildItem('item_tt1_puff_veg_mexican_cheese', 'canteen_main_1_teatime', 'cat_puff', 'Mexican Cheese Puff', 70, 'Zesty Mexican puff topped with melted cheese', 'snacks'),
  buildItem('item_tt1_puff_veg_italian_mex', 'canteen_main_1_teatime', 'cat_puff', 'Italian Mexican Puff', 70, 'Fusion Italian herbs & Mexican spice puff', 'snacks'),
  buildItem('item_tt1_puff_veg_schezwan_cheese', 'canteen_main_1_teatime', 'cat_puff', 'Schezwan Cheese Puff', 70, 'Spicy schezwan veg puff loaded with cheese', 'snacks'),
  buildItem('item_tt1_puff_veg_periperi_cheese', 'canteen_main_1_teatime', 'cat_puff', 'Peri Peri Cheese Puff', 70, 'Tangy peri-peri masala puff topped with cheese', 'snacks'),
  buildItem('item_tt1_puff_veg_cheese_nachos', 'canteen_main_1_teatime', 'cat_puff', 'Cheese Nachos Puff', 80, 'Loaded veg puff topped with crunchy nachos & cheese', 'snacks', true),
  buildItem('item_tt1_puff_veg_pizza', 'canteen_main_1_teatime', 'cat_puff', 'Pizza Puff', 80, 'Puff topped with pizza sauce, herbs & melted mozzarella', 'pizza', true),

  // Puff — Punjabi
  buildItem('item_tt1_puff_punjabi_simple', 'canteen_main_1_teatime', 'cat_puff', 'Simple Punjabi Puff', 30, 'Crispy puff stuffed with rich Punjabi masala filling', 'snacks'),
  buildItem('item_tt1_puff_punjabi_cheese', 'canteen_main_1_teatime', 'cat_puff', 'Punjabi Cheese Puff', 50, 'Punjabi masala puff loaded with grated cheese', 'snacks', true),
  buildItem('item_tt1_puff_punjabi_tandoori', 'canteen_main_1_teatime', 'cat_puff', 'Punjabi Tandoori Puff', 45, 'Punjabi puff finished with smoky tandoori sauce', 'snacks'),
  buildItem('item_tt1_puff_punjabi_mexican', 'canteen_main_1_teatime', 'cat_puff', 'Punjabi Mexican Puff', 60, 'Punjabi puff tossed with zesty Mexican flavours', 'snacks'),
  buildItem('item_tt1_puff_punjabi_tcp', 'canteen_main_1_teatime', 'cat_puff', 'Punjabi Tandoori Cheese Paneer Puff', 80, 'Punjabi puff loaded with tandoori paneer & cheese', 'snacks', true),
  buildItem('item_tt1_puff_punjabi_mex_cheese', 'canteen_main_1_teatime', 'cat_puff', 'Punjabi Mexican Cheese Puff', 80, 'Punjabi Mexican puff topped with melted cheese', 'snacks'),
  buildItem('item_tt1_puff_punjabi_ital_mex', 'canteen_main_1_teatime', 'cat_puff', 'Punjabi Italian Mexican Puff', 80, 'Fusion Italian-Mexican loaded Punjabi puff', 'snacks'),

  // Puff — Chinese
  buildItem('item_tt1_puff_chinese_simple', 'canteen_main_1_teatime', 'cat_puff', 'Simple Chinese Puff', 30, 'Flaky puff filled with spicy Chinese veggies & noodles', 'snacks'),
  buildItem('item_tt1_puff_chinese_cheese', 'canteen_main_1_teatime', 'cat_puff', 'Cheese Chinese Puff', 50, 'Chinese puff loaded with grated cheese', 'snacks'),

  // Thepla
  buildItem('item_tt1_thepla_simple', 'canteen_main_1_teatime', 'cat_thepla', 'Simple Thepla', 30, 'Soft traditional Gujarati methi thepla', 'snacks'),
  buildItem('item_tt1_thepla_butter', 'canteen_main_1_teatime', 'cat_thepla', 'Butter Thepla', 45, 'Warm methi thepla brushed generously with butter', 'snacks'),
  buildItem('item_tt1_thepla_maggi_butter', 'canteen_main_1_teatime', 'cat_thepla', 'Maggi Masala Butter Thepla', 50, 'Butter thepla dusted with savoury Maggi masala', 'snacks', true),
  buildItem('item_tt1_thepla_cheese', 'canteen_main_1_teatime', 'cat_thepla', 'Cheese Thepla', 60, 'Warm methi thepla topped with melted cheese', 'snacks'),
  buildItem('item_tt1_thepla_sukibhaji', 'canteen_main_1_teatime', 'cat_thepla', 'Thepla Sukibhaji', 60, 'Soft thepla served with spiced dry potato sukibhaji', 'snacks', true),
  buildItem('item_tt1_thepla_periperi_cheese', 'canteen_main_1_teatime', 'cat_thepla', 'Peri Peri Cheese Thepla', 80, 'Zesty peri-peri masala thepla loaded with cheese', 'snacks'),
  buildItem('item_tt1_thepla_schezwan_cheese', 'canteen_main_1_teatime', 'cat_thepla', 'Schezwan Cheese Thepla', 80, 'Spicy schezwan thepla topped with grated cheese', 'snacks'),
  buildItem('item_tt1_thepla_mexican_cheese', 'canteen_main_1_teatime', 'cat_thepla', 'Mexican Cheese Thepla', 80, 'Mexican-spiced thepla topped with melted cheese', 'snacks'),
  buildItem('item_tt1_thepla_tcp', 'canteen_main_1_teatime', 'cat_thepla', 'Tandoori Cheese Paneer Thepla', 90, 'Loaded thepla with tandoori paneer & melted cheese', 'snacks', true),
  buildItem('item_tt1_thepla_nachos', 'canteen_main_1_teatime', 'cat_thepla', 'Nachos Thepla', 90, 'Fusion thepla topped with crunchy nachos & cheese', 'snacks'),

  // Thep-Wrap
  buildItem('item_tt1_wrap_tandoori', 'canteen_main_1_teatime', 'cat_thep_wrap', 'Tandoori Thep-Wrap', 70, 'Soft thepla wrap filled with smoky tandoori veggies', 'snacks', true),
  buildItem('item_tt1_wrap_schezwan', 'canteen_main_1_teatime', 'cat_thep_wrap', 'Schezwan Thep-Wrap', 70, 'Spicy schezwan chutney stuffed thepla wrap', 'snacks'),
  buildItem('item_tt1_wrap_makhni_kathi', 'canteen_main_1_teatime', 'cat_thep_wrap', 'Makhni Kathi Thep-Wrap', 70, 'Creamy makhni-style kathi filling rolled in thepla', 'snacks'),
  buildItem('item_tt1_wrap_mexican_jalapeno', 'canteen_main_1_teatime', 'cat_thep_wrap', 'Mexican Jalapeno Thep-Wrap', 70, 'Zesty Mexican veggies & jalapeno thepla wrap', 'snacks'),
  buildItem('item_tt1_wrap_paneer_salsa', 'canteen_main_1_teatime', 'cat_thep_wrap', 'Paneer Salsa Thep-Wrap', 70, 'Spiced paneer & tangy salsa rolled in soft thepla', 'snacks', true),

  // Sandwiches
  buildItem('item_tt1_sw_cheese_grilled', 'canteen_main_1_teatime', 'cat_sandwiches', 'Cheese Grilled Sandwich', 70, 'Classic crispy grilled melted cheese sandwich', 'sandwich', true),
  buildItem('item_tt1_sw_mumbai_veg', 'canteen_main_1_teatime', 'cat_sandwiches', 'Mumbai Style Vegetable Sandwich', 70, 'Classic Mumbai street-style spiced veggie sandwich', 'sandwich'),
  buildItem('item_tt1_sw_cheese_veg_grilled', 'canteen_main_1_teatime', 'cat_sandwiches', 'Cheese Vegetable Grilled Sandwich', 80, 'Loaded fresh veggies & cheese grilled sandwich', 'sandwich', true),
  buildItem('item_tt1_sw_cheese_chutney_grilled', 'canteen_main_1_teatime', 'cat_sandwiches', 'Cheese Chutney Grilled Sandwich', 80, 'Green mint chutney & melted cheese grilled sandwich', 'sandwich'),
  buildItem('item_tt1_sw_mexican_cheese', 'canteen_main_1_teatime', 'cat_sandwiches', 'Mexican Cheese Sandwich', 80, 'Zesty Mexican-style veggies & cheese grilled sandwich', 'sandwich'),
  buildItem('item_tt1_sw_italian_mexican', 'canteen_main_1_teatime', 'cat_sandwiches', 'Italian Mexican Sandwich', 80, 'Fusion Italian herbs & Mexican cheese sandwich', 'sandwich'),
  buildItem('item_tt1_sw_csquare', 'canteen_main_1_teatime', 'cat_sandwiches', "C'Square Sandwich", 80, "Signature house-special C'Square grilled sandwich", 'sandwich', true),
  buildItem('item_tt1_sw_periperi', 'canteen_main_1_teatime', 'cat_sandwiches', 'Peri Peri Sandwich', 80, 'Zesty peri-peri seasoned grilled vegetable sandwich', 'sandwich'),
  buildItem('item_tt1_sw_cheese_chilly', 'canteen_main_1_teatime', 'cat_sandwiches', 'Cheese Chilly Sandwich', 80, 'Spicy green chilli & melted cheese grilled sandwich', 'sandwich', true),
  buildItem('item_tt1_sw_schezwan_cheese', 'canteen_main_1_teatime', 'cat_sandwiches', 'Schezwan Cheese Sandwich', 80, 'Spicy schezwan sauce & melted cheese sandwich', 'sandwich'),
  buildItem('item_tt1_sw_tandoori_cp', 'canteen_main_1_teatime', 'cat_sandwiches', 'Tandoori Cheese Paneer Sandwich', 90, 'Smoky tandoori paneer & cheese grilled sandwich', 'sandwich', true, true),
  buildItem('item_tt1_sw_paneer_makhni', 'canteen_main_1_teatime', 'cat_sandwiches', 'Paneer Makhni Sandwich', 90, 'Creamy paneer makhni stuffed grilled sandwich', 'sandwich', true),
  buildItem('item_tt1_sw_cheese_chocolate', 'canteen_main_1_teatime', 'cat_sandwiches', 'Cheese Chocolate Sandwich', 90, 'Sweet grilled chocolate spread & cheese sandwich', 'sandwich'),
  buildItem('item_tt1_sw_cheese_nachos', 'canteen_main_1_teatime', 'cat_sandwiches', 'Cheese Nachos Sandwich', 90, 'Crispy nachos & melted cheese loaded sandwich', 'sandwich'),
  buildItem('item_tt1_sw_club_3layer', 'canteen_main_1_teatime', 'cat_sandwiches', 'Club 3 Layer Sandwich', 100, 'Jumbo triple-layered loaded club grilled sandwich', 'sandwich', true, true),

  // Pizza
  buildItem('item_tt1_garlic_bread', 'canteen_main_1_teatime', 'cat_pizza', 'Garlic Bread', 90, 'Toasted garlic butter bread topped with melted cheese', 'pizza', true),
  buildItem('item_tt1_pizza_cheezy7', 'canteen_main_1_teatime', 'cat_pizza', 'Cheezy 7 Pizza', 120, 'House-special ultra-cheesy loaded seven-cheese style pizza', 'pizza', true, true),
  buildItem('item_tt1_pizza_italiano', 'canteen_main_1_teatime', 'cat_pizza', 'Italiano Pizza', 110, 'Herbed Italian-style veggie & mozzarella pizza', 'pizza'),
  buildItem('item_tt1_pizza_mexican_sombrero', 'canteen_main_1_teatime', 'cat_pizza', 'Mexican Sombrero Pizza', 110, 'Zesty Mexican-style loaded cheese pizza', 'pizza'),
  buildItem('item_tt1_pizza_peppy_paneer', 'canteen_main_1_teatime', 'cat_pizza', 'Peppy Paneer Pizza', 110, 'Spiced paneer cubes, crisp capsicum & cheese pizza', 'pizza', true),
  buildItem('item_tt1_pizza_italian_mexican', 'canteen_main_1_teatime', 'cat_pizza', 'Italian Mexican Pizza', 110, 'Fusion Italian herbs & Mexican toppings pizza', 'pizza'),
  buildItem('item_tt1_pizza_farmhouse', 'canteen_main_1_teatime', 'cat_pizza', 'Farmhouse Pizza', 110, 'Garden-fresh onion, tomato, capsicum & corn cheese pizza', 'pizza', true),

  // Burger & Buns
  buildItem('item_tt1_burger_tandoori', 'canteen_main_1_teatime', 'cat_burger_buns', 'Tandoori Burger', 80, 'Crispy veg patty burger with smoky tandoori sauce', 'burger'),
  buildItem('item_tt1_burger_periperi', 'canteen_main_1_teatime', 'cat_burger_buns', 'Peri Peri Burger', 80, 'Zesty peri-peri spiced crispy vegetable burger', 'burger'),
  buildItem('item_tt1_burger_mexican', 'canteen_main_1_teatime', 'cat_burger_buns', 'Mexican Burger', 80, 'Mexican-style seasoned veg patty burger', 'burger'),
  buildItem('item_tt1_burger_mexican_italian', 'canteen_main_1_teatime', 'cat_burger_buns', 'Mexican Italian Burger', 80, 'Fusion herbed Mexican-Italian style burger', 'burger'),
  buildItem('item_tt1_burger_american_cheese', 'canteen_main_1_teatime', 'cat_burger_buns', 'American Cheese Burger', 80, 'Classic crispy patty burger with American cheese slice', 'burger', true),
  buildItem('item_tt1_burger_cheese_supreme', 'canteen_main_1_teatime', 'cat_burger_buns', 'Cheese Supreme Burger', 100, 'Double-loaded supreme cheese vegetable burger', 'burger', true),
  buildItem('item_tt1_hotdog_classic', 'canteen_main_1_teatime', 'cat_burger_buns', 'Classic Hot-Dog', 60, 'Soft toasted bun with spiced veg filling & sauces', 'burger'),
  buildItem('item_tt1_hotdog_cheese', 'canteen_main_1_teatime', 'cat_burger_buns', 'Cheese Hot-Dog', 70, 'Classic hot-dog generously topped with melted cheese', 'burger', true),

  // Something Healthy
  buildItem('item_tt1_mix_kathod', 'canteen_main_1_teatime', 'cat_something_healthy', 'Mix Kathod', 50, 'Protein-rich spiced mixed sprouts & legumes bowl', 'snacks', true),
  buildItem('item_tt1_cheese_mix_kathod', 'canteen_main_1_teatime', 'cat_something_healthy', 'Cheese Mix Kathod', 60, 'Spiced mixed kathod topped with grated cheese', 'snacks'),

  // Oats
  buildItem('item_tt1_masala_oats', 'canteen_main_1_teatime', 'cat_oats', 'Masala Oats', 40, 'Warm savoury spiced masala oats bowl', 'snacks', true),
  buildItem('item_tt1_cheese_oats', 'canteen_main_1_teatime', 'cat_oats', 'Cheese Oats', 60, 'Creamy masala oats finished with melted cheese', 'snacks'),
  buildItem('item_tt1_veg_oats', 'canteen_main_1_teatime', 'cat_oats', 'Vegetable Oats', 60, 'Wholesome spiced oats cooked with mixed vegetables', 'snacks'),
  buildItem('item_tt1_cheese_veg_oats', 'canteen_main_1_teatime', 'cat_oats', 'Cheese Vegetable Oats', 70, 'Warm veggie oats topped with melted cheese', 'snacks', true),

  // ============================
  // Main Building 1st Floor (Stationary Side) — Shree Hari Fastfood
  // ============================
  // Sandwich
  buildItem('item_sh1_masala_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Masala Sandwich', 50, 'Spiced potato masala sandwich with green chutney', 'sandwich'),
  buildItem('item_sh1_butter_jam_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Butter Jam Sandwich', 50, 'Soft bread layered with creamy butter and fruit jam', 'sandwich'),
  buildItem('item_sh1_cheese_chilli_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Cheese Chilli Sandwich', 60, 'Grilled sandwich with green chilli & melted cheese', 'sandwich', true),
  buildItem('item_sh1_cheese_grill_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Cheese Grill Sandwich', 60, 'Classic crispy grilled vegetable & cheese sandwich', 'sandwich', true),
  buildItem('item_sh1_mexican_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Mexican Sandwich', 70, 'Zesty Mexican-style veggies, herbs & sauce grilled sandwich', 'sandwich'),
  buildItem('item_sh1_tandoori_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Tandoori Sandwich', 70, 'Smoky tandoori mayo grilled vegetable sandwich', 'sandwich'),
  buildItem('item_sh1_schezwan_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Schezwan Sandwich', 70, 'Spicy schezwan chutney vegetable grilled sandwich', 'sandwich'),
  buildItem('item_sh1_punjabi_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Punjabi Sandwich', 70, 'Hearty Punjabi-spiced grilled vegetable sandwich', 'sandwich'),
  buildItem('item_sh1_cheese_choco_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Cheese Chocolate Sandwich', 70, 'Sweet grilled chocolate spread & grated cheese sandwich', 'sandwich'),
  buildItem('item_sh1_italian_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Italian Sandwich', 70, 'Herbed Italian-style veggie & cheese grilled sandwich', 'sandwich'),
  buildItem('item_sh1_choco_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Chocolate Sandwich', 70, 'Rich chocolate spread toasted sandwich', 'sandwich'),
  buildItem('item_sh1_paneer_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Paneer Sandwich', 70, 'Grilled sandwich stuffed with spiced paneer cubes', 'sandwich'),
  buildItem('item_sh1_veg_cheese_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Veg Cheese Sandwich', 90, 'Loaded fresh vegetable & generous cheese grilled sandwich', 'sandwich', true),
  buildItem('item_sh1_club_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Club Sandwich', 100, 'Triple-layered loaded club grilled sandwich', 'sandwich', true),
  buildItem('item_sh1_paneer_makhani_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Paneer Makhani Sandwich', 110, 'Grilled sandwich with creamy paneer makhani filling', 'sandwich', true, true),
  buildItem('item_sh1_maharaja_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Maharaja Sandwich', 130, 'Jumbo multi-layered loaded Maharaja grilled sandwich', 'sandwich', true, true),
  buildItem('item_sh1_pizza_sw', 'canteen_main_1_stationary', 'cat_sandwich', 'Pizza Sandwich', 130, 'Toasted sandwich loaded with pizza sauce, veggies & melted cheese', 'sandwich', true),

  // Dabeli
  buildItem('item_sh1_dabeli', 'canteen_main_1_stationary', 'cat_dabeli', 'Dabeli', 30, 'Classic Kutchi spiced potato dabeli with peanuts & sev', 'snacks', true),
  buildItem('item_sh1_schezwan_dabeli', 'canteen_main_1_stationary', 'cat_dabeli', 'Schezwan Dabeli', 50, 'Spicy schezwan chutney Kutchi dabeli', 'snacks'),
  buildItem('item_sh1_cheese_dabeli', 'canteen_main_1_stationary', 'cat_dabeli', 'Cheese Dabeli', 50, 'Kutchi dabeli generously loaded with grated cheese', 'snacks', true),
  buildItem('item_sh1_kadai_dabeli', 'canteen_main_1_stationary', 'cat_dabeli', 'Kadai Dabeli', 50, 'Rich kadai-spiced Kutchi dabeli', 'snacks'),
  buildItem('item_sh1_mexican_dabeli', 'canteen_main_1_stationary', 'cat_dabeli', 'Mexican Dabeli', 50, 'Zesty Mexican-style masala & sauce dabeli', 'snacks'),

  // Vadapav
  buildItem('item_sh1_mayo_vadapav', 'canteen_main_1_stationary', 'cat_vadapav', 'Mayo Vadapav', 40, 'Hot potato vada pav drizzled with creamy mayo', 'snacks'),
  buildItem('item_sh1_schezwan_vadapav', 'canteen_main_1_stationary', 'cat_vadapav', 'Schezwan Vadapav', 40, 'Hot vada pav tossed with spicy schezwan chutney', 'snacks', true),
  buildItem('item_sh1_cheese_vadapav', 'canteen_main_1_stationary', 'cat_vadapav', 'Cheese Vadapav', 50, 'Crispy vada pav topped with grated cheese', 'snacks', true),
  buildItem('item_sh1_schezwan_cheese_vadapav', 'canteen_main_1_stationary', 'cat_vadapav', 'Schezwan Cheese Vadapav', 60, 'Spicy schezwan vada pav loaded with cheese', 'snacks'),
  buildItem('item_sh1_mayo_cheese_vadapav', 'canteen_main_1_stationary', 'cat_vadapav', 'Mayo Cheese Vadapav', 60, 'Creamy mayo vada pav topped with melted cheese', 'snacks'),
  buildItem('item_sh1_periperi_vadapav', 'canteen_main_1_stationary', 'cat_vadapav', 'Peri Peri Vadapav', 60, 'Zesty peri-peri masala seasoned vada pav', 'snacks'),
  buildItem('item_sh1_periperi_cheese_vadapav', 'canteen_main_1_stationary', 'cat_vadapav', 'Peri Peri Cheese Vadapav', 70, 'Spicy peri-peri vada pav loaded with cheese', 'snacks', true),
  buildItem('item_sh1_tandoori_cheese_vadapav', 'canteen_main_1_stationary', 'cat_vadapav', 'Tandoori Cheese Vadapav', 70, 'Smoky tandoori sauce vada pav topped with cheese', 'snacks'),

  // Puff
  buildItem('item_sh1_veg_puff', 'canteen_main_1_stationary', 'cat_puff', 'Veg Puff', 25, 'Flaky baked puff pastry stuffed with spiced veg filling', 'snacks', true, true),
  buildItem('item_sh1_veg_cheese_puff', 'canteen_main_1_stationary', 'cat_puff', 'Veg Cheese Puff', 50, 'Classic veg puff stuffed with melted cheese', 'snacks', true),
  buildItem('item_sh1_chinese_puff', 'canteen_main_1_stationary', 'cat_puff', 'Chinese Puff', 30, 'Crispy puff stuffed with spicy Chinese-style noodles & veggies', 'snacks'),
  buildItem('item_sh1_chinese_cheese_puff', 'canteen_main_1_stationary', 'cat_puff', 'Chinese Cheese Puff', 60, 'Chinese puff loaded with grated cheese', 'snacks'),
  buildItem('item_sh1_punjabi_puff', 'canteen_main_1_stationary', 'cat_puff', 'Punjabi Puff', 30, 'Crispy puff filled with rich Punjabi masala veggies', 'snacks'),
  buildItem('item_sh1_punjabi_cheese_puff', 'canteen_main_1_stationary', 'cat_puff', 'Punjabi Cheese Puff', 60, 'Punjabi masala puff loaded with cheese', 'snacks'),
  buildItem('item_sh1_schezwan_puff', 'canteen_main_1_stationary', 'cat_puff', 'Schezwan Puff', 50, 'Hot puff topped with spicy schezwan sauce', 'snacks'),
  buildItem('item_sh1_schezwan_cheese_puff', 'canteen_main_1_stationary', 'cat_puff', 'Schezwan Cheese Puff', 70, 'Spicy schezwan puff loaded with melted cheese', 'snacks', true),
  buildItem('item_sh1_mexican_puff', 'canteen_main_1_stationary', 'cat_puff', 'Mexican Puff', 50, 'Flaky puff with zesty Mexican masala & sauces', 'snacks'),
  buildItem('item_sh1_mexican_cheese_puff', 'canteen_main_1_stationary', 'cat_puff', 'Mexican Cheese Puff', 70, 'Mexican-style puff topped with generous cheese', 'snacks'),
  buildItem('item_sh1_tandoori_puff', 'canteen_main_1_stationary', 'cat_puff', 'Tandoori Puff', 50, 'Crispy puff finished with smoky tandoori sauce', 'snacks'),
  buildItem('item_sh1_tandoori_cheese_puff', 'canteen_main_1_stationary', 'cat_puff', 'Tandoori Cheese Puff', 70, 'Tandoori puff loaded with grated cheese', 'snacks', true),

  // Garlic Bread
  buildItem('item_sh1_cheese_garlic_bread', 'canteen_main_1_stationary', 'cat_garlic_bread', 'Cheese Garlic Bread', 70, 'Toasted garlic butter bread topped with melted cheese', 'pizza', true),
  buildItem('item_sh1_supreme_garlic_bread', 'canteen_main_1_stationary', 'cat_garlic_bread', 'Supreme Garlic Bread', 80, 'Loaded garlic bread with veggies, herbs & melted cheese', 'pizza', true),

  // Pizza
  buildItem('item_sh1_margherita_pizza', 'canteen_main_1_stationary', 'cat_pizza', 'Margherita Pizza', 120, 'Classic pizza with tangy tomato sauce & mozzarella cheese', 'pizza', true),
  buildItem('item_sh1_cheese_corn_pizza', 'canteen_main_1_stationary', 'cat_pizza', 'Cheese Corn Pizza', 130, 'Golden sweet corn & melted cheese pizza', 'pizza', true),
  buildItem('item_sh1_veg_pizza', 'canteen_main_1_stationary', 'cat_pizza', 'Veg Pizza', 130, 'Fresh onion, capsicum, tomato & cheese pizza', 'pizza'),
  buildItem('item_sh1_kadai_pizza', 'canteen_main_1_stationary', 'cat_pizza', 'Kadai Pizza', 140, 'Spiced Indian kadai-style veggie & cheese pizza', 'pizza'),
  buildItem('item_sh1_mexican_pizza', 'canteen_main_1_stationary', 'cat_pizza', 'Mexican Pizza', 140, 'Zesty Mexican-seasoned toppings & melted cheese pizza', 'pizza'),
  buildItem('item_sh1_tandoori_paneer_pizza', 'canteen_main_1_stationary', 'cat_pizza', 'Tandoori Paneer Pizza', 150, 'Smoky tandoori paneer cubes, veggies & cheese pizza', 'pizza', true, true),
  buildItem('item_sh1_italian_pizza', 'canteen_main_1_stationary', 'cat_pizza', 'Italian Pizza', 150, 'Herbed Italian-style veggie & mozzarella pizza', 'pizza'),

  // Maggi
  buildItem('item_sh1_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Maggi', 40, 'Classic steaming hot masala Maggi noodles', 'snacks', true),
  buildItem('item_sh1_veg_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Veg Maggi', 50, 'Hot masala Maggi cooked with fresh chopped veggies', 'snacks'),
  buildItem('item_sh1_schezwan_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Schezwan Maggi', 70, 'Spicy schezwan tossed Maggi noodles', 'snacks'),
  buildItem('item_sh1_tandoori_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Tandoori Maggi', 70, 'Maggi noodles tossed in smoky tandoori sauce', 'snacks'),
  buildItem('item_sh1_periperi_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Peri Peri Maggi', 70, 'Zesty peri-peri masala Maggi noodles', 'snacks'),
  buildItem('item_sh1_cheese_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Cheese Maggi', 70, 'Creamy masala Maggi topped with grated cheese', 'snacks', true),
  buildItem('item_sh1_periperi_cheese_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Peri Peri Cheese Maggi', 90, 'Spicy peri-peri Maggi loaded with melted cheese', 'snacks'),
  buildItem('item_sh1_schezwan_cheese_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Schezwan Cheese Maggi', 90, 'Schezwan spiced Maggi loaded with melted cheese', 'snacks'),
  buildItem('item_sh1_veg_cheese_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Veg Cheese Maggi', 90, 'Fresh veggie masala Maggi topped with generous cheese', 'snacks', true),
  buildItem('item_sh1_tandoori_cheese_maggi', 'canteen_main_1_stationary', 'cat_maggi', 'Tandoori Cheese Maggi', 90, 'Smoky tandoori Maggi loaded with melted cheese', 'snacks'),

  // ============================
  // Main Building 4th & 5th Floor — Lalaji Snacks
  // ============================
  ...buildLalajiMenu('canteen_main_4', 'l4'),
  ...buildLalajiMenu('canteen_main_5', 'l5'),

  // ============================
  // Main Building 6th Floor — Shri Hari Jalaram Canteen
  // ============================
  // Snacks
  buildItem('item_j6_samosa_plate', 'canteen_main_6', 'cat_snacks', 'Samosa Plate', 50, 'Fresh crispy samosa plate served with tangy chutneys', 'samosa', true, true),
  buildItem('item_j6_samosa_chaat', 'canteen_main_6', 'cat_snacks', 'Samosa Chaat', 60, 'Crushed samosa topped with ragda, chutneys, onion & sev', 'samosa', true, true),
  buildItem('item_j6_dahi_samosa', 'canteen_main_6', 'cat_snacks', 'Dahi Samosa', 60, 'Crispy samosa topped with chilled sweet curd, chutneys & sev', 'samosa'),
  buildItem('item_j6_pauva', 'canteen_main_6', 'cat_snacks', 'Pauva', 40, 'Light spiced flattened rice garnished with sev, peanuts & lemon', 'snacks', true),
  buildItem('item_j6_steam_dhokla', 'canteen_main_6', 'cat_snacks', 'Steam Dhokla', 45, 'Soft steamed white dhokla tempered with mustard seeds & sesame', 'snacks'),
  buildItem('item_j6_khandvi', 'canteen_main_6', 'cat_snacks', 'Khandvi', 45, 'Delicate rolled gram flour snacks with coconut & mustard tadka', 'snacks'),
  buildItem('item_j6_idli', 'canteen_main_6', 'cat_snacks', 'Idli', 45, 'Soft steamed idlis served fresh with chutney & sambar', 'idli'),
  buildItem('item_j6_patra', 'canteen_main_6', 'cat_snacks', 'Patra', 45, 'Traditional spiced colocasia leaf rolls with sesame tempering', 'snacks'),
  buildItem('item_j6_khaman', 'canteen_main_6', 'cat_snacks', 'Khaman', 45, 'Fluffy sweet-and-tangy Gujarati khaman with green chillies', 'snacks', true),
  buildItem('item_j6_sev_khamni', 'canteen_main_6', 'cat_snacks', 'Sev Khamni', 60, 'Crumbled spiced khaman topped with crunchy sev & pomegranate', 'snacks'),
  buildItem('item_j6_kachori_chaat', 'canteen_main_6', 'cat_snacks', 'Kachori Chaat', 55, 'Crispy kachori topped with spiced ragda, chutneys & sev', 'snacks'),
  buildItem('item_j6_dahi_kachori', 'canteen_main_6', 'cat_snacks', 'Dahi Kachori', 60, 'Crispy kachori layered with chilled curd, sweet-spicy chutneys & sev', 'snacks'),
  buildItem('item_j6_vagharelo_rotlo', 'canteen_main_6', 'cat_snacks', 'Vagharelo Rotlo', 65, 'Kathiyawadi tempered bajra rotlo sautéed with spices & buttermilk', 'snacks', true, true),
  buildItem('item_j6_pani_puri', 'canteen_main_6', 'cat_snacks', 'Pani Puri', 30, 'Crispy puris stuffed with spiced potato & chilled mint-tamarind water', 'snacks', true),
  buildItem('item_j6_sev_puri', 'canteen_main_6', 'cat_snacks', 'Sev Puri', 40, 'Flat puris loaded with potato, chutneys, onion & fine sev', 'snacks'),
  buildItem('item_j6_dahi_puri', 'canteen_main_6', 'cat_snacks', 'Dahi Puri', 45, 'Crisp puris filled with potato, chilled dahi, chutneys & sev', 'snacks'),
  buildItem('item_j6_bhungra_bateta', 'canteen_main_6', 'cat_snacks', 'Bhungra Bateta', 50, 'Spicy garlic baby potatoes served with crunchy fried bhungra', 'snacks', true, true),
  buildItem('item_j6_chana_masala_chaat', 'canteen_main_6', 'cat_snacks', 'Chana Masala Chaat', 60, 'Tangy spiced chickpea chaat tossed with onion, tomato & lemon', 'snacks'),
  buildItem('item_j6_bhel', 'canteen_main_6', 'cat_snacks', 'Bhel', 60, 'Crunchy puffed rice tossed with chutneys, veggies & sev', 'snacks'),
  buildItem('item_j6_dahi_vada', 'canteen_main_6', 'cat_snacks', 'Dahi Vada', 70, 'Soft lentil vadas soaked in creamy sweet curd with chutneys', 'snacks'),
  buildItem('item_j6_pav_ragdo', 'canteen_main_6', 'cat_snacks', 'Pav Ragdo', 50, 'Buttered pav served with hot spiced white pea ragda', 'snacks'),
  buildItem('item_j6_pav_gathiya', 'canteen_main_6', 'cat_snacks', 'Pav Gathiya', 50, 'Soft pav stuffed with crispy gathiya & spicy garlic chutney', 'snacks'),
  buildItem('item_j6_dal_pakvan', 'canteen_main_6', 'cat_snacks', 'Dal Pakvan', 50, 'Crispy fried pakvan served with spiced chana dal & chutneys', 'snacks', true),

  // Bhakhri
  buildItem('item_j6_masala_bhakhri', 'canteen_main_6', 'cat_bhakhri', 'Masala Bhakhri', 35, 'Crispy roasted Gujarati masala bhakhri', 'snacks'),
  buildItem('item_j6_cheese_masala_bhakhri', 'canteen_main_6', 'cat_bhakhri', 'Cheese Masala Bhakhri', 60, 'Crispy masala bhakhri topped with grated cheese & spices', 'snacks', true),
  buildItem('item_j6_cheese_maggi_bhakhri', 'canteen_main_6', 'cat_bhakhri', 'Cheese Maggi Masala Bhakhri', 65, 'Crispy bhakhri layered with Maggi masala & melted cheese', 'snacks', true),
  buildItem('item_j6_cheese_periperi_bhakhri', 'canteen_main_6', 'cat_bhakhri', 'Cheese Peri Peri Masala Bhakhri', 65, 'Zesty peri-peri masala bhakhri loaded with cheese', 'snacks'),

  // Thepla
  buildItem('item_j6_thepla', 'canteen_main_6', 'cat_thepla', 'Thepla', 45, 'Soft homemade methi thepla served with pickle/chutney', 'snacks'),
  buildItem('item_j6_butter_thepla', 'canteen_main_6', 'cat_thepla', 'Butter Thepla', 60, 'Warm methi thepla generously brushed with butter', 'snacks'),
  buildItem('item_j6_cheese_thepla', 'canteen_main_6', 'cat_thepla', 'Cheese Thepla', 65, 'Soft thepla topped with melted cheese', 'snacks', true),
  buildItem('item_j6_cheese_maggi_thepla', 'canteen_main_6', 'cat_thepla', 'Cheese Maggi Masala Thepla', 75, 'Thepla seasoned with Maggi masala & grated cheese', 'snacks', true),
  buildItem('item_j6_cheese_periperi_thepla', 'canteen_main_6', 'cat_thepla', 'Cheese Peri Peri Masala Thepla', 75, 'Spicy peri-peri masala thepla with rich cheese topping', 'snacks'),

  // Maggie
  buildItem('item_j6_masala_maggi', 'canteen_main_6', 'cat_maggie', 'Masala Maggi', 50, 'Classic piping hot masala Maggi noodles', 'snacks', true, true),
  buildItem('item_j6_cheese_masala_maggi', 'canteen_main_6', 'cat_maggie', 'Cheese Masala Maggi', 70, 'Creamy masala Maggi topped with generous grated cheese', 'snacks', true, true),
  buildItem('item_j6_butter_maggi', 'canteen_main_6', 'cat_maggie', 'Butter Maggi', 60, 'Rich masala Maggi finished with melted butter', 'snacks'),

  // Farali
  buildItem('item_j6_dahi_chevdo', 'canteen_main_6', 'cat_farali', 'Dahi Chevdo', 60, 'Crunchy farali chevdo topped with chilled sweet curd', 'snacks'),
  buildItem('item_j6_dahi_wafers', 'canteen_main_6', 'cat_farali', 'Dahi Wafers', 60, 'Crispy potato wafers layered with chilled curd & farali masala', 'snacks'),
  buildItem('item_j6_farali_bhel', 'canteen_main_6', 'cat_farali', 'Farali Bhel', 60, 'Fasting-friendly farali bhel with peanuts, wafers & chutneys', 'snacks', true),
  buildItem('item_j6_suki_bhaji', 'canteen_main_6', 'cat_farali', 'Suki Bhaji', 35, 'Mildly spiced farali dry potato bhaji', 'snacks'),

  // Drinks
  buildItem('item_j6_tea', 'canteen_main_6', 'cat_drinks', 'Tea', 10, 'Fresh hot campus chai', 'chai', true, true),
  buildItem('item_j6_coffee', 'canteen_main_6', 'cat_drinks', 'Coffee', 25, 'Hot brewed milk coffee', 'chai'),
  buildItem('item_j6_bournvita', 'canteen_main_6', 'cat_drinks', 'Bournvita', 30, 'Warm chocolate malt milk drink', 'chai'),
  buildItem('item_j6_bourn_tea', 'canteen_main_6', 'cat_drinks', 'Bourn Tea', 30, 'Special chocolate-flavoured hot tea', 'chai'),
  buildItem('item_j6_lassi', 'canteen_main_6', 'cat_drinks', 'Lassi', 50, 'Thick chilled sweet Punjabi lassi', 'coldcoffee', true),
  buildItem('item_j6_flavour_lassi', 'canteen_main_6', 'cat_drinks', 'Flavour Lassi', 60, 'Chilled flavoured sweet lassi', 'coldcoffee'),
  buildItem('item_j6_buttermilk', 'canteen_main_6', 'cat_drinks', 'Buttermilk', 10, 'Refreshing spiced masala chaas', 'coldcoffee', true),
  buildItem('item_j6_cold_coffee', 'canteen_main_6', 'cat_drinks', 'Cold Coffee', 80, 'Chilled creamy blended cold coffee', 'coldcoffee', true),
  buildItem('item_j6_dahi', 'canteen_main_6', 'cat_drinks', 'Dahi', 20, 'Fresh chilled cup of curd', 'coldcoffee'),
  buildItem('item_j6_cold_drinks', 'canteen_main_6', 'cat_drinks', 'Cold Drinks (MRP)', 20, 'Chilled soft drink bottle/can (charged as per MRP)', 'coldcoffee'),
  buildItem('item_j6_water_bottle', 'canteen_main_6', 'cat_drinks', 'Water Bottle (MRP)', 20, 'Packaged drinking water bottle (charged as per MRP)', 'coldcoffee'),
  buildItem('item_j6_chocolate', 'canteen_main_6', 'cat_drinks', 'Chocolate (MRP)', 20, 'Assorted packaged chocolates (charged as per MRP)', 'snacks'),

  // ============================
  // Faculty Canteen (Floor 3)
  // ============================
  buildItem(
    'item_special_thali_fac',
    'canteen_faculty_3',
    'cat_meals',
    'Executive Special Thali',
    140,
    'Paneer Makhani, seasonal dry sabji, Dal Tadka, Jeera Rice, 4 Butter Rotis & Gulab Jamun',
    'thali',
    true,
    true
  ),
];

export const DEMO_PROFILES: UserProfile[] = [
  {
    user_id: 'MQ0t0Npgc8YZ84BBA9TJj0Hsxfu1',
    name: 'Aarav Patel',
    enrollment_number: '92100103001',
    email: 'student@marwadiuniversity.ac.in',
    role_id: 'student',
    role: 'Student',
    account_status: 'active',
    is_deleted: false,
    assigned_canteen_ids: [],
    favourite_canteen_ids: ['canteen_main_6'],
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    user_id: 'G5haZNruKoWvbuZ1GLqEViMGnEI2',
    name: 'Prof. Rajesh Sharma',
    enrollment_number: 'FAC-CE-108',
    email: 'faculty@marwadiuniversity.ac.in',
    role_id: 'faculty',
    role: 'Faculty',
    account_status: 'active',
    is_deleted: false,
    assigned_canteen_ids: [],
    favourite_canteen_ids: ['canteen_faculty_3'],
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    user_id: 'kUAxH2ffeTgYjkVtCyF3o5t7zms1',
    name: 'Jalaram Canteen Operator (Floor 6)',
    enrollment_number: 'OP-MAIN-6',
    email: 'operator1@marwadiuniversity.ac.in',
    role_id: 'operator',
    role: 'Canteen Operator',
    account_status: 'active',
    is_deleted: false,
    assigned_canteen_ids: ['canteen_main_6'],
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    user_id: 'Za3OUQPOnnOzeo3CkBX1ael6iEv1',
    name: 'Lalaji Snacks Operator (Floor 4 & 5)',
    enrollment_number: 'OP-MAIN-4',
    email: 'operator2@marwadiuniversity.ac.in',
    role_id: 'operator',
    role: 'Canteen Operator',
    account_status: 'active',
    is_deleted: false,
    assigned_canteen_ids: ['canteen_main_4', 'canteen_main_5'],
    created_at: nowIso,
    updated_at: nowIso,
  },
  {
    user_id: 'nIMAuizi4dciH3yfbDkYuEYgKYF3',
    name: 'Campus Director (Admin)',
    enrollment_number: 'ADMIN-001',
    email: 'admin@marwadiuniversity.ac.in',
    role_id: 'admin',
    role: 'College Administrator',
    account_status: 'active',
    is_deleted: false,
    assigned_canteen_ids: [],
    created_at: nowIso,
    updated_at: nowIso,
  },
];

export const INITIAL_REVENUE: Revenue[] = [
  {
    revenue_id: 'rev_canteen_faculty_3',
    canteen_id: 'canteen_faculty_3',
    date: nowIso.split('T')[0],
    total_revenue: 2800,
    total_orders: 14,
    updated_at: nowIso,
  },
];

export const INITIAL_PAYMENTS_HISTORY: PaymentHistory[] = [
  {
    payment_id: 'pay_003',
    user_id: 'G5haZNruKoWvbuZ1GLqEViMGnEI2',
    order_id: 'ord_103',
    canteen_id: 'canteen_faculty_3',
    price: 140,
    payment_mode: 'online_demo',
    payment_status: 'PAID_ONLINE_DEMO',
    timestamp: nowIso,
  },
];

export const INITIAL_PAYMENT_HISTORY = INITIAL_PAYMENTS_HISTORY;