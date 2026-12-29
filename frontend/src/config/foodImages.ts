import type { ImageSourcePropType } from 'react-native';

// Exact local assets from Frontend/assets/Food/
const IMAGES = {
  anyBurger: require('../../assets/Food/any burger.jpg'),
  bhakri: require('../../assets/Food/bhakri.jpg'),
  bhel: require('../../assets/Food/bhel.jpg'),
  blackCoffee: require('../../assets/Food/black coffee.jpg'),
  breadButterJam: require('../../assets/Food/bread butter jam.jpg'),
  breadButterSandwich: require('../../assets/Food/bread butter sandwich.jpg'),
  butterMilk: require('../../assets/Food/butter milk.jpg'),
  butterscotchShake: require('../../assets/Food/butterscotch shake.jpg'),
  cheeseBurger: require('../../assets/Food/cheese burger.jpg'),
  cheeseChilli: require('../../assets/Food/cheese chilli.jpg'),
  cheeseCorn: require('../../assets/Food/cheese corn.jpg'),
  cheeseDabeli: require('../../assets/Food/cheese dablei.avif'),
  cheeseFrankie: require('../../assets/Food/cheese frankie.jpg'),
  cheeseThepla: require('../../assets/Food/cheese hepla.jpg'),
  cheeseMaggie: require('../../assets/Food/cheese maggie.webp'),
  chinesePuff: require('../../assets/Food/chinese puff.jpg'),
  chocBrownieShake: require('../../assets/Food/choc browine shake.jpg'),
  chocSandwich: require('../../assets/Food/choclate sandwhich.jpg'),
  chocoChipShake: require('../../assets/Food/Chocolate-Chip-Frappe shake.jpg'),
  classicColdCoffee: require('../../assets/Food/classic cold coffe.png'),
  coldCoffeeIceCream: require('../../assets/Food/cold coffe with ice cream.jpg'),
  coldCoffee: require('../../assets/Food/cold coffe.jpg'),
  dahiChevda: require('../../assets/Food/dahi chevda.jpg'),
  dahiPuri: require('../../assets/Food/dahi puri.jpg'),
  dalPakwan: require('../../assets/Food/dal pakwan.avif'),
  dips: require('../../assets/Food/dipss.jpg'),
  faraliBhel: require('../../assets/Food/farali bhel.jpg'),
  ferreroShake: require('../../assets/Food/forrero rosher shake.jpg'),
  fryIdli: require('../../assets/Food/fry idlii.jpg'),
  garlicBreadToppings: require('../../assets/Food/garlic bread with topings.jpg'),
  garlicBun: require('../../assets/Food/garlic bun.jpg'),
  ghughra: require('../../assets/Food/ghughra.jpg'),
  garlicBread: require('../../assets/Food/gRLIC BREd.jpg'),
  hotCoffee: require('../../assets/Food/hot coffe.webp'),
  hotTea: require('../../assets/Food/hot tea.jpg'),
  idliSambhar: require('../../assets/Food/idli sambhar.jpg'),
  khamanDhokla: require('../../assets/Food/khaman dhokla.jpg'),
  kitkatShake: require('../../assets/Food/kitkat shake.jpg'),
  kulchaPizza: require('../../assets/Food/kulcha pizza.jpg'),
  kurkureWaferChaat: require('../../assets/Food/kure kure and waffer chat.jpg'),
  margheritaPizza: require('../../assets/Food/margerta pizza.jpg'),
  masalaMaggie: require('../../assets/Food/masala maggie.jpg'),
  menduVada: require('../../assets/Food/mendu vada.jpg'),
  mexicanPaneerPuff: require('../../assets/Food/mexican or paneer puff.jpg'),
  oats: require('../../assets/Food/oats.jpg'),
  oreoShake: require('../../assets/Food/oero shake.jpg'),
  paneerPizza: require('../../assets/Food/paneer pizza.jpg'),
  paniPuri: require('../../assets/Food/pani puri.jpg'),
  poha: require('../../assets/Food/poha.jpg'),
  ragda: require('../../assets/Food/ragda.jpg'),
  redVelvetShake: require('../../assets/Food/red velvet shake.jpg'),
  regularDabeli: require('../../assets/Food/regulardabeli.webp'),
  samosa: require('../../assets/Food/samosaa.webp'),
  samosaChaat: require('../../assets/Food/saomosa chat.jpg'),
  sevPuri: require('../../assets/Food/sev puri.jpg'),
  schezwanCheeseVadapav: require('../../assets/Food/sheswan cheese vadapav.jpg'),
  schezwanFrankie: require('../../assets/Food/sheswan frankiee.jpg'),
  schezwanMaggie: require('../../assets/Food/sheswan maggie.jpg'),
  schezwanPizza: require('../../assets/Food/sheswan pizza.jpg'),
  schezwanVadapav: require('../../assets/Food/sheswan vadapav.jpg'),
  steamDhokla: require('../../assets/Food/steam dhokla.avif'),
  strawberryShake: require('../../assets/Food/strawbeery shake.jpg'),
  sukiBhaji: require('../../assets/Food/suki bhaji.jpg'),
  tandooriBurger: require('../../assets/Food/tandoori burger.jpg'),
  tandooriFrankie: require('../../assets/Food/tandoori frankiee.jpg'),
  tandooriSandwich: require('../../assets/Food/tandoori sandwich.jpg'),
  tandooriVadapav: require('../../assets/Food/tandoori vadapav godfather junglee.avif'),
  tandooriPuff: require('../../assets/Food/tandorri puff.jpg'),
  thepla: require('../../assets/Food/thepla.jpg'),
  vadapavRegular: require('../../assets/Food/vadapav regular.jpg'),
  vegBurger: require("../../assets/Food/veg burger'.jpg"),
  vegCheesePuff: require('../../assets/Food/veg cheese ouff.jpg'),
  vegFrankie: require('../../assets/Food/veg frankie.jpg'),
  vegMaggie: require('../../assets/Food/veg maggie.jpg'),
  vegPuff: require('../../assets/Food/veg ouff.jpg'),
  vegPizza: require('../../assets/Food/veg pizza.jpg'),
  vegCheeseSandwich: require('../../assets/Food/veg xheese sandwich.jpg'),
  vegSchezwanSandwich: require('../../assets/Food/Veg-Schezwan sandwhich.jpg'),
} as const;

// Deterministically pick a different photo from a pool based on the item name
const pickFromPool = (pool: ImageSourcePropType[], key: string): ImageSourcePropType => {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return pool[hash % pool.length];
};

// Category pools (excluding fake-transparent veg sandwich.png and non-pizza cheese corn.jpg)
const VADAPAV_POOL: ImageSourcePropType[] = [
  IMAGES.vadapavRegular,
  IMAGES.schezwanVadapav,
  IMAGES.schezwanCheeseVadapav,
  IMAGES.tandooriVadapav,
];

const SANDWICH_POOL: ImageSourcePropType[] = [
  IMAGES.vegCheeseSandwich,
  IMAGES.cheeseChilli,
  IMAGES.tandooriSandwich,
  IMAGES.vegSchezwanSandwich,
];

const PIZZA_POOL: ImageSourcePropType[] = [
  IMAGES.vegPizza,
  IMAGES.margheritaPizza,
  IMAGES.paneerPizza,
  IMAGES.schezwanPizza,
];

const PUFF_POOL: ImageSourcePropType[] = [
  IMAGES.vegPuff,
  IMAGES.vegCheesePuff,
  IMAGES.tandooriPuff,
  IMAGES.chinesePuff,
  IMAGES.mexicanPaneerPuff,
];

const MAGGI_POOL: ImageSourcePropType[] = [
  IMAGES.masalaMaggie,
  IMAGES.vegMaggie,
  IMAGES.cheeseMaggie,
  IMAGES.schezwanMaggie,
];

const PLACEHOLDER_FALLBACKS: Record<string, ImageSourcePropType> = {
  pizza: IMAGES.vegPizza,
  sandwich: IMAGES.vegCheeseSandwich,
  burger: IMAGES.vegBurger,
  coldcoffee: IMAGES.coldCoffee,
  chai: IMAGES.hotTea,
  samosa: IMAGES.samosa,
  idli: IMAGES.idliSambhar,
  thali: IMAGES.dalPakwan,
  snacks: IMAGES.samosaChaat,
};

export const getFoodImageSource = (
  itemName?: string | null,
  placeholderKey?: string | null,
  imageUrl?: string | null
): ImageSourcePropType => {
  if (imageUrl && imageUrl.trim()) {
    return { uri: imageUrl.trim() };
  }

  const name = (itemName || '').toLowerCase();

  // 1. VADAPAV (checked FIRST so "tandoori cheese vadapav" never matches sandwich!)
  if (name.includes('vadapav') || name.includes('vada pav')) {
    if (name.includes('schezwan') && name.includes('cheese')) return IMAGES.schezwanCheeseVadapav;
    if (name.includes('schezwan')) return IMAGES.schezwanVadapav;
    if (name.includes('tandoori')) return IMAGES.tandooriVadapav;
    if (name.includes('cheese')) return IMAGES.schezwanCheeseVadapav;
    if (name.includes('peri peri') || name.includes('mayo')) return pickFromPool(VADAPAV_POOL, name);
    return IMAGES.vadapavRegular;
  }

  // 2. DABELI
  if (name.includes('dabeli')) {
    return name.includes('cheese') ? IMAGES.cheeseDabeli : IMAGES.regularDabeli;
  }

  // 3. SANDWICH (checked BEFORE pizza so "pizza sandwich" shows a sandwich!)
  if (name.includes('sandwich') || name.includes('bread butter') || name.includes('jam bread')) {
    if (name.includes('butter jam') || name.includes('jam bread')) return IMAGES.breadButterJam;
    if (name.includes('bread butter')) return IMAGES.breadButterSandwich;
    if (name.includes('chocolate')) return IMAGES.chocSandwich;
    if (name.includes('cheese chilli') || name.includes('cheese chilly')) return IMAGES.cheeseChilli;
    if (name.includes('schezwan')) return IMAGES.vegSchezwanSandwich;
    if (name.includes('tandoori') || name.includes('makhani') || name.includes('makhni')) {
      return IMAGES.tandooriSandwich;
    }
    if (name.includes('veg cheese') || name.includes('cheese grill') || name.includes('club')) {
      return IMAGES.vegCheeseSandwich;
    }
    return pickFromPool(SANDWICH_POOL, name);
  }

  // 4. PUFF
  if (name.includes('puff')) {
    if (name.includes('chinese')) return IMAGES.chinesePuff;
    if (name.includes('mexican') || name.includes('paneer')) return IMAGES.mexicanPaneerPuff;
    if (name.includes('tandoori') || name.includes('punjabi')) return IMAGES.tandooriPuff;
    if (name.includes('cheese')) return IMAGES.vegCheesePuff;
    return pickFromPool(PUFF_POOL, name);
  }

  // 5. FRANKIE & THEP-WRAP
  if (name.includes('frankie') || name.includes('thep-wrap') || name.includes('wrap')) {
    if (name.includes('schezwan')) return IMAGES.schezwanFrankie;
    if (name.includes('tandoori')) return IMAGES.tandooriFrankie;
    if (name.includes('cheese') || name.includes('paneer')) return IMAGES.cheeseFrankie;
    return IMAGES.vegFrankie;
  }

  // 6. BURGER & HOT-DOG
  if (name.includes('burger') || name.includes('hot-dog') || name.includes('hotdog')) {
    if (name.includes('tandoori')) return IMAGES.tandooriBurger;
    if (name.includes('cheese')) return IMAGES.cheeseBurger;
    if (name.includes('hot-dog') || name.includes('hotdog')) return IMAGES.anyBurger;
    return IMAGES.vegBurger;
  }

  // 7. GARLIC BREAD & PIZZA
  if (name.includes('garlic bread')) {
    return name.includes('supreme') ? IMAGES.garlicBreadToppings : IMAGES.garlicBread;
  }
  if (name.includes('garlic bun')) return IMAGES.garlicBun;
  if (name.includes('pizza kulcha') || name.includes('kulcha pizza')) return IMAGES.kulchaPizza;
  if (name.includes('pizza')) {
    if (name.includes('margherita')) return IMAGES.margheritaPizza;
    if (name.includes('paneer') || name.includes('peppy')) return IMAGES.paneerPizza;
    if (name.includes('schezwan') || name.includes('kadai')) return IMAGES.schezwanPizza;
    // Any other pizza (including Cheese Corn Pizza) falls back to a pizza image
    return pickFromPool(PIZZA_POOL, name);
  }

  // 8. MAGGI
  if (name.includes('maggi')) {
    if (name.includes('schezwan')) return IMAGES.schezwanMaggie;
    if (name.includes('veg-cheese') || name.includes('veg cheese') || name.includes('veg maggi')) {
      return IMAGES.vegMaggie;
    }
    if (name.includes('cheese')) return IMAGES.cheeseMaggie;
    return pickFromPool(MAGGI_POOL, name);
  }

  // 9. THEPLA & BHAKHRI
  if (name.includes('thepla')) return name.includes('cheese') ? IMAGES.cheeseThepla : IMAGES.thepla;
  if (name.includes('bhakhri') || name.includes('rotlo')) return IMAGES.bhakri;

  // 10. TEA, COFFEE, COLD COFFEE, SHAKES & DAIRY
  if (name.includes('black coffee')) return IMAGES.blackCoffee;
  if (
    name.includes('cold coffee') ||
    name.includes('mocha') ||
    name.includes('davidoff') ||
    name.includes('roast') ||
    name.includes('hazelnut') ||
    name.includes('irish')
  ) {
    if (name.includes('ice-cream') || name.includes('ice cream')) return IMAGES.coldCoffeeIceCream;
    if (name.includes('classic')) return IMAGES.classicColdCoffee;
    return IMAGES.coldCoffee;
  }
  if (name.includes('hot coffee') || name.includes('coffee')) return IMAGES.hotCoffee;
  if (name.includes('tea') || name.includes('chai')) return IMAGES.hotTea;
  if (name.includes('kitkat') || name.includes('kit-kat')) return IMAGES.kitkatShake;
  if (name.includes('oreo')) return IMAGES.oreoShake;
  if (name.includes('brownie')) return IMAGES.chocBrownieShake;
  if (name.includes('nutella') || name.includes('ferrero')) return IMAGES.ferreroShake;
  if (name.includes('choco chip') || name.includes('chocochip')) return IMAGES.chocoChipShake;
  if (name.includes('butterscotch')) return IMAGES.butterscotchShake;
  if (name.includes('strawberry')) return IMAGES.strawberryShake;
  if (name.includes('shake') || name.includes('bournvita') || name.includes('vita')) {
    return IMAGES.redVelvetShake;
  }
  if (name.includes('buttermilk') || name.includes('butter milk') || name.includes('lassi') || name.includes('dahi')) {
    return IMAGES.butterMilk;
  }

  // 11. CHAAT, GUJARATI SNACKS, SOUTH INDIAN & HEALTHY
  if (name.includes('kurkure') || name.includes('wafer chaat')) return IMAGES.kurkureWaferChaat;
  if (name.includes('samosa chaat') || name.includes('dahi samosa')) return IMAGES.samosaChaat;
  if (name.includes('samosa')) return IMAGES.samosa;
  if (name.includes('pani puri') || name.includes('pani-puri')) return IMAGES.paniPuri;
  if (name.includes('sev puri')) return IMAGES.sevPuri;
  if (name.includes('dahi puri')) return IMAGES.dahiPuri;
  if (name.includes('farali bhel')) return IMAGES.faraliBhel;
  if (name.includes('bhel')) return IMAGES.bhel;
  if (name.includes('dahi chevdo') || name.includes('dahi wafers')) return IMAGES.dahiChevda;
  if (name.includes('ghughara')) return IMAGES.ghughra;
  if (name.includes('dal pakwan') || name.includes('dal pakvan')) return IMAGES.dalPakwan;
  if (name.includes('ragdo') || name.includes('ragda')) return IMAGES.ragda;
  if (name.includes('steam dhokla')) return IMAGES.steamDhokla;
  if (name.includes('khaman') || name.includes('dhokla') || name.includes('khandvi') || name.includes('patra')) {
    return IMAGES.khamanDhokla;
  }
  if (name.includes('pauva') || name.includes('poha')) return IMAGES.poha;
  if (name.includes('suki bhaji') || name.includes('sukibhaji')) return IMAGES.sukiBhaji;
  if (name.includes('extra dip')) return IMAGES.dips;
  if (name.includes('fried idli')) return IMAGES.fryIdli;
  if (name.includes('idli')) return IMAGES.idliSambhar;
  if (name.includes('vada')) return IMAGES.menduVada;
  if (name.includes('oats') || name.includes('kathod')) return IMAGES.oats;
  if (name.includes('cheese corn')) return IMAGES.cheeseCorn;

  const normalizedKey = (placeholderKey || 'snacks').toLowerCase();
  return PLACEHOLDER_FALLBACKS[normalizedKey] || PLACEHOLDER_FALLBACKS.snacks;
};