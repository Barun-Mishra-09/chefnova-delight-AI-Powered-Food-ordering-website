// ChefNova seed data: 5 restaurants, 52+ menu items, 5 coupons
export type Restaurant = {
  id: string;
  name: string;
  cuisines: string[];
  rating: number;
  reviews: number;
  costForTwo: number;
  deliveryMins: number;
  deliveryFee: number;
  freeAbove: number;
  cover: string;
  logo: string;
  promoted?: boolean;
  pureVeg?: boolean;
  offer?: string;
  distanceKm: number;
  lat: number;
  lng: number;
  address: string;
  fssai: string;
  crowd: "empty" | "moderate" | "busy";
};

export type MenuItem = {
  id: string;
  restaurantId: string;
  category: string;
  name: string;
  description: string;
  price: number;
  discountedPrice?: number;
  image: string;
  isVeg: boolean;
  spiceLevel: 0 | 1 | 2 | 3;
  calories: number;
  prepTime: number;
  rating: number;
  isBestseller?: boolean;
  isChefsSpecial?: boolean;
  customizations?: { name: string; type: "single" | "multiple"; options: { label: string; price: number }[] }[];
};

export const restaurants: Restaurant[] = [
  {
    id: "rest-spice-garden", name: "Spice Garden", cuisines: ["North Indian", "Mughlai"],
    rating: 4.5, reviews: 2847, costForTwo: 600, deliveryMins: 35, deliveryFee: 30, freeAbove: 500,
    cover: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=100&h=100&fit=crop",
    promoted: true, offer: "50% OFF up to ₹150", distanceKm: 2.4, lat: 12.9716, lng: 77.5946,
    address: "MG Road, Bangalore", fssai: "10019022001234", crowd: "moderate",
  },
  {
    id: "rest-pizza-paradise", name: "Pizza Paradise", cuisines: ["Italian", "Pizza"],
    rating: 4.3, reviews: 1923, costForTwo: 700, deliveryMins: 30, deliveryFee: 40, freeAbove: 600,
    cover: "https://images.unsplash.com/photo-1571997478779-2adcbbe9ab2f?w=800&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100&h=100&fit=crop",
    offer: "20% OFF", distanceKm: 3.1, lat: 12.9750, lng: 77.6050,
    address: "Indiranagar, Bangalore", fssai: "10019022001235", crowd: "busy",
  },
  {
    id: "rest-burger-barn", name: "Burger Barn", cuisines: ["American", "Burgers"],
    rating: 4.2, reviews: 1456, costForTwo: 500, deliveryMins: 22, deliveryFee: 25, freeAbove: 400,
    cover: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=100&h=100&fit=crop",
    promoted: true, offer: "Buy 1 Get 1", distanceKm: 1.8, lat: 12.9680, lng: 77.5890,
    address: "Koramangala, Bangalore", fssai: "10019022001236", crowd: "empty",
  },
  {
    id: "rest-dragon-wok", name: "Dragon Wok", cuisines: ["Chinese", "Indo-Chinese"],
    rating: 4.1, reviews: 987, costForTwo: 550, deliveryMins: 28, deliveryFee: 35, freeAbove: 500,
    cover: "https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=800&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=100&h=100&fit=crop",
    offer: "Free dessert", distanceKm: 2.9, lat: 12.9770, lng: 77.5970,
    address: "HSR Layout, Bangalore", fssai: "10019022001237", crowd: "moderate",
  },
  {
    id: "rest-dosa-corner", name: "Dosa Corner", cuisines: ["South Indian"],
    rating: 4.6, reviews: 3421, costForTwo: 250, deliveryMins: 20, deliveryFee: 20, freeAbove: 300,
    cover: "https://images.unsplash.com/photo-1567337710282-00832b415979?w=800&h=400&fit=crop",
    logo: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=100&h=100&fit=crop",
    pureVeg: true, offer: "10% OFF", distanceKm: 1.2, lat: 12.9650, lng: 77.5850,
    address: "Jayanagar, Bangalore", fssai: "10019022001238", crowd: "empty",
  },
];

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=400&h=300&fit=crop`;

export const menuItems: MenuItem[] = [
  { id: "test-payment", restaurantId: "rest-pizza-paradise", category: "Special Test", name: "TEST - Rs 1 Payment", description: "Testing UPI Payment - Only Rs 1 (99% OFF)", price: 100, discountedPrice: 1, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", isVeg: true, isBestseller: true, spiceLevel: 0, calories: 100, rating: 5.0, prepTime: 5 },
  // PIZZA
  { id: "pz1", restaurantId: "rest-pizza-paradise", category: "Pizza", name: "Margherita", description: "Classic delight with 100% real mozzarella cheese and fresh tomato sauce on a hand-tossed crust.", price: 249, image: img("1574071318508-1cdbab80d002"), isVeg: true, spiceLevel: 0, calories: 540, prepTime: 18, rating: 4.5, isBestseller: true,
    customizations: [{ name: "Size", type: "single", options: [{ label: "Regular", price: 0 }, { label: "Medium", price: 80 }, { label: "Large", price: 150 }] }, { name: "Extra Toppings", type: "multiple", options: [{ label: "Extra Cheese", price: 50 }, { label: "Olives", price: 30 }, { label: "Jalapeños", price: 25 }] }] },
  { id: "pz2", restaurantId: "rest-pizza-paradise", category: "Pizza", name: "Farmhouse Pizza", description: "Loaded with onions, capsicum, tomatoes, and mushrooms on a cheesy base — a garden on a pizza.", price: 399, image: img("1565299624946-b28f40a0ae38"), isVeg: true, spiceLevel: 1, calories: 680, prepTime: 20, rating: 4.4 },
  { id: "pz3", restaurantId: "rest-pizza-paradise", category: "Pizza", name: "Chicken Tikka Pizza", description: "Tandoori chicken tikka chunks, onions, and peppers over spiced tomato sauce and melted mozzarella.", price: 449, image: img("1565299507177-b0ac66763828"), isVeg: false, spiceLevel: 2, calories: 760, prepTime: 22, rating: 4.6, isBestseller: true, isChefsSpecial: true },
  { id: "pz4", restaurantId: "rest-pizza-paradise", category: "Pizza", name: "Paneer Tikka Pizza", description: "Marinated paneer cubes, capsicum and onion on a smoky tomato base finished with mozzarella.", price: 399, image: img("1604382355076-af4b0eb60143"), isVeg: true, spiceLevel: 2, calories: 700, prepTime: 20, rating: 4.5 },
  { id: "pz5", restaurantId: "rest-pizza-paradise", category: "Pizza", name: "BBQ Chicken Pizza", description: "Smoky BBQ sauce, grilled chicken, red onions and a generous double-cheese blend.", price: 429, image: img("1593560708920-61dd98c46a4e"), isVeg: false, spiceLevel: 1, calories: 780, prepTime: 22, rating: 4.4 },

  // BURGERS
  { id: "bg1", restaurantId: "rest-burger-barn", category: "Burgers", name: "Classic Veg Burger", description: "Crispy potato patty with fresh lettuce, tomato and signature sauce in a toasted brioche bun.", price: 149, image: img("1571091718767-18b5b1457add"), isVeg: true, spiceLevel: 1, calories: 480, prepTime: 12, rating: 4.2, isBestseller: true },
  { id: "bg2", restaurantId: "rest-burger-barn", category: "Burgers", name: "Chicken Zinger", description: "Spicy crispy fried chicken fillet, mayo, lettuce in a soft sesame bun. Bold and fiery.", price: 229, image: img("1568901346375-23c9450c58cd"), isVeg: false, spiceLevel: 3, calories: 620, prepTime: 14, rating: 4.5, isBestseller: true },
  { id: "bg3", restaurantId: "rest-burger-barn", category: "Burgers", name: "Double Smash Burger", description: "Two juicy smashed beef-style patties, cheddar, caramelized onions, and house smash sauce.", price: 349, image: img("1550317138-10000687a72b"), isVeg: false, spiceLevel: 1, calories: 820, prepTime: 16, rating: 4.6, isChefsSpecial: true },
  { id: "bg4", restaurantId: "rest-burger-barn", category: "Burgers", name: "Mushroom Swiss Burger", description: "Sautéed mushrooms, melted Swiss cheese and truffle aioli over a flame-grilled patty.", price: 279, image: img("1572802419224-296b0aeee0d9"), isVeg: true, spiceLevel: 0, calories: 560, prepTime: 14, rating: 4.3 },
  { id: "bg5", restaurantId: "rest-burger-barn", category: "Burgers", name: "Crispy Chicken Burger", description: "Buttermilk fried chicken, slaw and pickles in a buttered brioche — crunch in every bite.", price: 249, image: img("1606755962773-d324e0a13086"), isVeg: false, spiceLevel: 2, calories: 600, prepTime: 14, rating: 4.4 },

  // BIRYANI
  { id: "by1", restaurantId: "rest-spice-garden", category: "Biryani", name: "Hyderabadi Chicken Biryani", description: "Long-grain basmati rice slow-cooked with tender chicken, saffron, and aromatic spices.", price: 349, image: img("1563379091339-03b21ab4a4f8"), isVeg: false, spiceLevel: 3, calories: 720, prepTime: 30, rating: 4.8, isBestseller: true, isChefsSpecial: true },
  { id: "by2", restaurantId: "rest-spice-garden", category: "Biryani", name: "Veg Dum Biryani", description: "Fragrant basmati layered with vegetables, kewra and mint, slow-cooked in a sealed handi.", price: 249, image: img("1631452180519-c014fe946bc7"), isVeg: true, spiceLevel: 2, calories: 580, prepTime: 28, rating: 4.4 },
  { id: "by3", restaurantId: "rest-spice-garden", category: "Biryani", name: "Lucknowi Mutton Biryani", description: "Awadhi-style mutton biryani with rose water, kewra and slow-cooked tender mutton.", price: 449, image: img("1589302168068-964664d93dc0"), isVeg: false, spiceLevel: 3, calories: 820, prepTime: 35, rating: 4.7, isChefsSpecial: true },

  // NORTH INDIAN
  { id: "ni1", restaurantId: "rest-spice-garden", category: "North Indian", name: "Butter Chicken", description: "Tender tandoori chicken simmered in a rich tomato-cashew gravy with butter and cream.", price: 320, image: img("1603894584373-5ac82b2ae398"), isVeg: false, spiceLevel: 2, calories: 540, prepTime: 22, rating: 4.7, isBestseller: true },
  { id: "ni2", restaurantId: "rest-spice-garden", category: "North Indian", name: "Dal Makhani", description: "Black lentils slow-cooked overnight with butter, cream and a hint of smoky tomato.", price: 249, image: img("1626100134240-3e6c2c08d4f6"), isVeg: true, spiceLevel: 1, calories: 420, prepTime: 20, rating: 4.6, isBestseller: true },
  { id: "ni3", restaurantId: "rest-spice-garden", category: "North Indian", name: "Paneer Butter Masala", description: "Cottage cheese cubes in a velvety tomato-butter gravy with kasuri methi.", price: 289, image: img("1631452180775-e0a5d1c9e9c5"), isVeg: true, spiceLevel: 2, calories: 510, prepTime: 18, rating: 4.5 },
  { id: "ni4", restaurantId: "rest-spice-garden", category: "North Indian", name: "Chole Bhature", description: "Spicy chickpea curry served with two fluffy deep-fried bhature and pickle on the side.", price: 169, image: img("1626776876729-bab4369a5a5a"), isVeg: true, spiceLevel: 2, calories: 680, prepTime: 16, rating: 4.4 },
  { id: "ni5", restaurantId: "rest-spice-garden", category: "North Indian", name: "Palak Paneer", description: "Fresh spinach puree cooked with paneer cubes, ginger, garlic and warm spices.", price: 269, image: img("1601050690597-df0568f70950"), isVeg: true, spiceLevel: 1, calories: 460, prepTime: 18, rating: 4.3 },
  { id: "ni6", restaurantId: "rest-spice-garden", category: "North Indian", name: "Tandoori Chicken", description: "Half chicken marinated in yogurt and spices, roasted in a traditional clay tandoor.", price: 349, image: img("1599487488170-d11ec9c172f0"), isVeg: false, spiceLevel: 3, calories: 480, prepTime: 25, rating: 4.6 },
  { id: "ni7", restaurantId: "rest-spice-garden", category: "North Indian", name: "Garlic Naan", description: "Soft tandoor-baked bread brushed with garlic butter and chopped coriander.", price: 69, image: img("1610057099443-fde8c4d50f91"), isVeg: true, spiceLevel: 0, calories: 220, prepTime: 8, rating: 4.5, isBestseller: true },
  { id: "ni8", restaurantId: "rest-spice-garden", category: "North Indian", name: "Chicken Tikka", description: "Boneless chicken cubes marinated in yogurt and spices, char-grilled in a tandoor.", price: 299, image: img("1599487488170-d11ec9c172f0"), isVeg: false, spiceLevel: 2, calories: 380, prepTime: 20, rating: 4.5 },
  { id: "ni9", restaurantId: "rest-spice-garden", category: "North Indian", name: "Malai Kofta", description: "Soft paneer-potato dumplings in a creamy cashew-tomato gravy with a hint of saffron.", price: 279, image: img("1567188040759-fb8a883dc6d8"), isVeg: true, spiceLevel: 1, calories: 540, prepTime: 20, rating: 4.4 },

  // CHINESE
  { id: "ch1", restaurantId: "rest-dragon-wok", category: "Chinese", name: "Hakka Noodles", description: "Wok-tossed noodles with crunchy julienned vegetables in a savory soy-sesame sauce.", price: 229, image: img("1612929633738-8fe44f7ec841"), isVeg: true, spiceLevel: 1, calories: 480, prepTime: 14, rating: 4.3, isBestseller: true },
  { id: "ch2", restaurantId: "rest-dragon-wok", category: "Chinese", name: "Veg Manchurian", description: "Crispy vegetable balls tossed in a tangy garlic-soy Manchurian gravy.", price: 189, image: img("1585032226651-759b368d7246"), isVeg: true, spiceLevel: 2, calories: 420, prepTime: 16, rating: 4.2 },
  { id: "ch3", restaurantId: "rest-dragon-wok", category: "Chinese", name: "Chicken Fried Rice", description: "Long-grain rice stir-fried with chicken, egg, spring onions and a touch of soy.", price: 219, image: img("1603133872878-684f208fb84b"), isVeg: false, spiceLevel: 1, calories: 540, prepTime: 14, rating: 4.4 },
  { id: "ch4", restaurantId: "rest-dragon-wok", category: "Chinese", name: "Spring Rolls", description: "Golden crispy rolls stuffed with cabbage, carrots and bean sprouts. Served with sweet chilli.", price: 149, image: img("1606503153255-59d8b8b8ab3a"), isVeg: true, spiceLevel: 1, calories: 320, prepTime: 12, rating: 4.3 },
  { id: "ch5", restaurantId: "rest-dragon-wok", category: "Chinese", name: "Chilli Chicken", description: "Crispy chicken tossed with bell peppers, onions and a fiery Indo-Chinese chilli sauce.", price: 259, image: img("1525755662778-989d0524087e"), isVeg: false, spiceLevel: 3, calories: 520, prepTime: 16, rating: 4.5, isChefsSpecial: true },
  { id: "ch6", restaurantId: "rest-dragon-wok", category: "Chinese", name: "Paneer Chilli", description: "Cubes of paneer wok-tossed with peppers, onion and tangy schezwan-style sauce.", price: 229, image: img("1626100134240-3e6c2c08d4f6"), isVeg: true, spiceLevel: 3, calories: 460, prepTime: 14, rating: 4.4 },

  // SOUTH INDIAN
  { id: "si1", restaurantId: "rest-dosa-corner", category: "South Indian", name: "Masala Dosa", description: "Crispy fermented rice crepe stuffed with spiced potato masala. Served with sambar & chutneys.", price: 129, image: img("1630383249896-424e482df921"), isVeg: true, spiceLevel: 1, calories: 420, prepTime: 12, rating: 4.7, isBestseller: true },
  { id: "si2", restaurantId: "rest-dosa-corner", category: "South Indian", name: "Idli Sambar", description: "Three steamed soft rice cakes with piping-hot sambar and coconut chutney.", price: 99, image: img("1589301760014-d929f3979dbc"), isVeg: true, spiceLevel: 1, calories: 280, prepTime: 8, rating: 4.5 },
  { id: "si3", restaurantId: "rest-dosa-corner", category: "South Indian", name: "Mysore Masala Dosa", description: "Crispy dosa with spicy red Mysore chutney inside and spiced potato filling.", price: 149, image: img("1668236543090-82eba5ee5976"), isVeg: true, spiceLevel: 2, calories: 460, prepTime: 14, rating: 4.6, isChefsSpecial: true },
  { id: "si4", restaurantId: "rest-dosa-corner", category: "South Indian", name: "Rava Dosa", description: "Lacy, crisp semolina dosa with onion and cumin. Light, crackly, and aromatic.", price: 119, image: img("1626776877423-cad19fda86c5"), isVeg: true, spiceLevel: 1, calories: 360, prepTime: 12, rating: 4.4 },
  { id: "si5", restaurantId: "rest-dosa-corner", category: "South Indian", name: "Medu Vada", description: "Crispy golden lentil donuts, fluffy inside, served with sambar and coconut chutney.", price: 89, image: img("1630383249896-424e482df921"), isVeg: true, spiceLevel: 1, calories: 240, prepTime: 10, rating: 4.4 },
  { id: "si6", restaurantId: "rest-dosa-corner", category: "South Indian", name: "Filter Coffee", description: "South Indian style strong filter coffee with frothy boiled milk in a steel tumbler.", price: 39, image: img("1509042239860-f550ce710b93"), isVeg: true, spiceLevel: 0, calories: 110, prepTime: 5, rating: 4.7, isBestseller: true },

  // DESSERTS
  { id: "ds1", restaurantId: "rest-spice-garden", category: "Desserts", name: "Gulab Jamun", description: "Warm milk dumplings soaked in cardamom-saffron sugar syrup. Two pieces per serving.", price: 89, image: img("1601303516534-bfb15f9be79f"), isVeg: true, spiceLevel: 0, calories: 320, prepTime: 5, rating: 4.6 },
  { id: "ds2", restaurantId: "rest-pizza-paradise", category: "Desserts", name: "Chocolate Brownie", description: "Warm fudgy brownie with molten chocolate centre, dusted with cocoa.", price: 179, image: img("1606313564200-e75d5e30476c"), isVeg: true, spiceLevel: 0, calories: 460, prepTime: 8, rating: 4.7, isBestseller: true },
  { id: "ds3", restaurantId: "rest-spice-garden", category: "Desserts", name: "Rasgulla", description: "Soft spongy cottage cheese balls soaked in light cardamom sugar syrup.", price: 79, image: img("1605197181624-cdfa15b46e62"), isVeg: true, spiceLevel: 0, calories: 220, prepTime: 5, rating: 4.5 },
  { id: "ds4", restaurantId: "rest-dosa-corner", category: "Desserts", name: "Kulfi", description: "Slow-cooked traditional Indian ice cream with cardamom and crushed pistachios.", price: 99, image: img("1571115764595-644a1f56a55c"), isVeg: true, spiceLevel: 0, calories: 280, prepTime: 5, rating: 4.5 },
  { id: "ds5", restaurantId: "rest-spice-garden", category: "Desserts", name: "Rasmalai", description: "Soft paneer discs in saffron-cardamom thickened milk, garnished with pistachios.", price: 109, image: img("1605197948642-f2762e0b7d9b"), isVeg: true, spiceLevel: 0, calories: 320, prepTime: 5, rating: 4.7, isChefsSpecial: true },

  // BEVERAGES
  { id: "bv1", restaurantId: "rest-spice-garden", category: "Beverages", name: "Mango Lassi", description: "Thick yogurt smoothie blended with sweet Alphonso mangoes and a hint of cardamom.", price: 99, image: img("1546039907-7fa05f864c02"), isVeg: true, spiceLevel: 0, calories: 240, prepTime: 5, rating: 4.6, isBestseller: true },
  { id: "bv2", restaurantId: "rest-burger-barn", category: "Beverages", name: "Cold Coffee", description: "Chilled coffee blended with milk, sugar and ice cream — frothy, creamy and rich.", price: 129, image: img("1461023058943-07fcbe16d735"), isVeg: true, spiceLevel: 0, calories: 280, prepTime: 6, rating: 4.5 },
  { id: "bv3", restaurantId: "rest-dosa-corner", category: "Beverages", name: "Lime Soda", description: "Refreshing fresh lime with chilled soda — sweet, salty or mixed.", price: 69, image: img("1556679343-c7306c1976bc"), isVeg: true, spiceLevel: 0, calories: 90, prepTime: 3, rating: 4.3 },
  { id: "bv4", restaurantId: "rest-dosa-corner", category: "Beverages", name: "Masala Chai", description: "Strong Indian tea brewed with milk and a warm spice blend of cardamom, ginger and clove.", price: 49, image: img("1597318181409-cf64d0b5d8a2"), isVeg: true, spiceLevel: 0, calories: 120, prepTime: 5, rating: 4.6 },
  { id: "bv5", restaurantId: "rest-dragon-wok", category: "Beverages", name: "Watermelon Juice", description: "Freshly pressed seedless watermelon, chilled and lightly seasoned with mint.", price: 89, image: img("1622543925917-763c34d1a86e"), isVeg: true, spiceLevel: 0, calories: 110, prepTime: 4, rating: 4.4 },
  { id: "bv6", restaurantId: "rest-burger-barn", category: "Beverages", name: "Oreo Shake", description: "Thick milkshake blended with Oreo cookies, topped with whipped cream and crumble.", price: 149, image: img("1572490122747-3968b75cc699"), isVeg: true, spiceLevel: 0, calories: 420, prepTime: 6, rating: 4.7, isChefsSpecial: true },

  // SNACKS
  { id: "sn1", restaurantId: "rest-spice-garden", category: "Snacks", name: "Samosa", description: "Crisp golden pastry pockets stuffed with spiced potato and peas. Two pieces.", price: 59, image: img("1601050690597-df0568f70950"), isVeg: true, spiceLevel: 2, calories: 280, prepTime: 8, rating: 4.5 },
  { id: "sn2", restaurantId: "rest-burger-barn", category: "Snacks", name: "Loaded Fries", description: "Crispy fries topped with melted cheese, jalapeños, sour cream and BBQ drizzle.", price: 149, image: img("1573080496219-bb080dd4f877"), isVeg: true, spiceLevel: 2, calories: 520, prepTime: 12, rating: 4.5, isBestseller: true },
  { id: "sn3", restaurantId: "rest-spice-garden", category: "Snacks", name: "Pani Puri", description: "Crispy hollow puris filled with spicy tangy mint water, tamarind chutney and chickpeas.", price: 79, image: img("1606491956689-2ea866880c84"), isVeg: true, spiceLevel: 3, calories: 240, prepTime: 8, rating: 4.6 },
  { id: "sn4", restaurantId: "rest-dragon-wok", category: "Snacks", name: "Chicken Momos", description: "Steamed Tibetan-style dumplings filled with juicy minced chicken. Served with red chutney.", price: 149, image: img("1626776877560-d3a9c4e8e5e5"), isVeg: false, spiceLevel: 2, calories: 360, prepTime: 14, rating: 4.5 },

  // COMBOS
  { id: "cb1", restaurantId: "rest-spice-garden", category: "Combos", name: "Family Feast", description: "Butter Chicken + Dal Makhani + 4 Naan + Veg Biryani + Gulab Jamun (4). Perfect for 4.", price: 849, discountedPrice: 849, image: img("1567188040759-fb8a883dc6d8"), isVeg: false, spiceLevel: 2, calories: 2400, prepTime: 35, rating: 4.7, isChefsSpecial: true },
  { id: "cb2", restaurantId: "rest-burger-barn", category: "Combos", name: "Burger Meal", description: "Any burger + medium fries + cold drink. The classic combo that hits the spot.", price: 299, discountedPrice: 299, image: img("1571091718767-18b5b1457add"), isVeg: false, spiceLevel: 2, calories: 1100, prepTime: 14, rating: 4.5, isBestseller: true },
  { id: "cb3", restaurantId: "rest-dosa-corner", category: "Combos", name: "South Indian Thali", description: "Idli, Vada, Masala Dosa, Sambar, Chutneys, Rice, Rasam, Curd and Sweet on a single platter.", price: 169, discountedPrice: 169, image: img("1626776876729-bab4369a5a5a"), isVeg: true, spiceLevel: 1, calories: 980, prepTime: 18, rating: 4.6, isBestseller: true },
];
// MRP for combos
menuItems.find(m => m.id === "cb1")!.price = 999;
menuItems.find(m => m.id === "cb1")!.discountedPrice = 849;
menuItems.find(m => m.id === "cb2")!.price = 349;
menuItems.find(m => m.id === "cb2")!.discountedPrice = 299;
menuItems.find(m => m.id === "cb3")!.price = 199;
menuItems.find(m => m.id === "cb3")!.discountedPrice = 169;

export type Coupon = {
  code: string; description: string; type: "percent" | "flat" | "freedel";
  value: number; maxDiscount?: number; minOrder: number; validUntil: string;
};
export const coupons: Coupon[] = [
  { code: "WELCOME50", description: "50% OFF on your first order", type: "percent", value: 50, maxDiscount: 150, minOrder: 199, validUntil: "2026-12-31" },
  { code: "FLAT100", description: "Flat ₹100 off on orders above ₹500", type: "flat", value: 100, minOrder: 500, validUntil: "2026-12-31" },
  { code: "FREEDEL", description: "Free delivery on any order", type: "freedel", value: 0, minOrder: 0, validUntil: "2026-12-31" },
  { code: "COMBO20", description: "20% OFF on all combo meals", type: "percent", value: 20, maxDiscount: 200, minOrder: 299, validUntil: "2026-12-31" },
  { code: "WEEKEND", description: "₹75 off on weekend orders", type: "flat", value: 75, minOrder: 400, validUntil: "2026-12-31" },
];

export const categories = [
  { id: "Pizza", label: "Pizza", emoji: "🍕" },
  { id: "Burgers", label: "Burgers", emoji: "🍔" },
  { id: "Biryani", label: "Biryani", emoji: "🍗" },
  { id: "North Indian", label: "North Indian", emoji: "🥘" },
  { id: "Chinese", label: "Chinese", emoji: "🍜" },
  { id: "South Indian", label: "South Indian", emoji: "🌮" },
  { id: "Desserts", label: "Desserts", emoji: "🍰" },
  { id: "Beverages", label: "Drinks", emoji: "🥤" },
  { id: "Snacks", label: "Snacks", emoji: "🍟" },
  { id: "Combos", label: "Combos", emoji: "🍱" },
];

export const heroBanners = [
  { title: "50% OFF First Order! 🎉", subtitle: "Use code WELCOME50", bg: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=400&fit=crop", tint: "from-orange-600/80 to-red-600/40" },
  { title: "Free Delivery above ₹500 🚚", subtitle: "On all your favourite cuisines", bg: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&h=400&fit=crop", tint: "from-amber-600/80 to-orange-600/40" },
  { title: "Book a Table 🍽️", subtitle: "Skip the line. Dine right in.", bg: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop", tint: "from-rose-700/80 to-orange-600/40" },
  { title: "ChefNova Premium 👑", subtitle: "Unlimited free delivery & perks", bg: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200&h=400&fit=crop", tint: "from-amber-700/80 to-yellow-500/40" },
  { title: "Today's Special 🔥", subtitle: "Curated chef picks just for you", bg: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=1200&h=400&fit=crop", tint: "from-red-700/80 to-orange-500/40" },
];