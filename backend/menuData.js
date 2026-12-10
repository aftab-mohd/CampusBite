// This file holds all 58 CampusBite menu items in one place
// so that index.js stays short and easy to read.
// Each item uses the exact field names we will later save in our database table (menu_items).

const menuItems = [
  // ==========================================
  // 1. PIZZAS
  // ==========================================
  // --- VEG ---
  {
    id: 1,
    category: 'PIZZAS',
    food_type: 'VEG',
    item_name: 'Margherita Pizza',
    description: 'Classic pizza topped with rich tomato sauce and melted mozzarella cheese.',
    price: 149,
    image: '/images/margherita-pizza.jpg',
    preparation_time: 15, // in minutes
    availability_status: 'AVAILABLE'
  },
  {
    id: 2,
    category: 'PIZZAS',
    food_type: 'VEG',
    item_name: 'Farmhouse Pizza',
    description: 'Loaded with crunchy onions, capsicum, tomatoes, and sweet corn.',
    price: 179,
    image: '/images/farmhouse-pizza.jpg',
    preparation_time: 15,
    availability_status: 'AVAILABLE'
  },
  {
    id: 3,
    category: 'PIZZAS',
    food_type: 'VEG',
    item_name: 'Paneer Tikka Pizza',
    description: 'Spiced tandoori paneer cubes with onions and cheese on a crispy crust.',
    price: 199,
    image: '/images/paneer-tikka-pizza.jpg',
    preparation_time: 18,
    availability_status: 'AVAILABLE'
  },
  {
    id: 4,
    category: 'PIZZAS',
    food_type: 'VEG',
    item_name: 'Peri Peri Cheese Pizza',
    description: 'Spicy peri peri seasoning paired with extra gooey mozzarella cheese.',
    price: 189,
    image: '/images/peri-peri-cheese-pizza.jpg',
    preparation_time: 15,
    availability_status: 'AVAILABLE'
  },
  // --- NON-VEG ---
  {
    id: 5,
    category: 'PIZZAS',
    food_type: 'NON_VEG',
    item_name: 'Chicken Tikka Pizza',
    description: 'Juicy roasted chicken tikka chunks with onions and mozzarella.',
    price: 219,
    image: '/images/chicken-tikka-pizza.jpg',
    preparation_time: 18,
    availability_status: 'AVAILABLE'
  },
  {
    id: 6,
    category: 'PIZZAS',
    food_type: 'NON_VEG',
    item_name: 'BBQ Chicken Pizza',
    description: 'Smoky barbecue chicken pieces topped with melted cheese.',
    price: 229,
    image: '/images/bbq-chicken-pizza.jpg',
    preparation_time: 18,
    availability_status: 'AVAILABLE'
  },
  {
    id: 7,
    category: 'PIZZAS',
    food_type: 'NON_VEG',
    item_name: 'Chicken Peri Peri Pizza',
    description: 'Fiery peri peri chicken slices with bell peppers and cheese.',
    price: 239,
    image: '/images/chicken-peri-peri-pizza.jpg',
    preparation_time: 18,
    availability_status: 'AVAILABLE'
  },

  // ==========================================
  // 2. PASTAS
  // ==========================================
  // --- VEG ---
  {
    id: 8,
    category: 'PASTAS',
    food_type: 'VEG',
    item_name: 'Alfredo White Sauce Pasta',
    description: 'Creamy garlic white sauce pasta with herbs and sweet corn.',
    price: 159,
    image: '/images/alfredo-white-sauce-pasta.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 9,
    category: 'PASTAS',
    food_type: 'VEG',
    item_name: 'Arrabbiata Red Sauce Pasta',
    description: 'Tangy and mildly spicy tomato basil sauce tossed with penne.',
    price: 149,
    image: '/images/arrabbiata-red-sauce-pasta.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 10,
    category: 'PASTAS',
    food_type: 'VEG',
    item_name: 'Pink Sauce Pasta',
    description: 'Best of both worlds—creamy white and tangy red sauce mixed together.',
    price: 169,
    image: '/images/pink-sauce-pasta.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 11,
    category: 'PASTAS',
    food_type: 'VEG',
    item_name: 'Indian Masala Pasta',
    description: 'Desi-style spiced pasta cooked with onions, capsicum, and Indian masalas.',
    price: 139,
    image: '/images/indian-masala-pasta.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  // --- NON-VEG ---
  {
    id: 12,
    category: 'PASTAS',
    food_type: 'NON_VEG',
    item_name: 'Chicken Alfredo Pasta',
    description: 'Rich creamy white sauce pasta tossed with tender chicken strips.',
    price: 199,
    image: '/images/chicken-alfredo-pasta.jpg',
    preparation_time: 15,
    availability_status: 'AVAILABLE'
  },
  {
    id: 13,
    category: 'PASTAS',
    food_type: 'NON_VEG',
    item_name: 'Chicken Arrabbiata Pasta',
    description: 'Spicy tomato garlic pasta served with grilled chicken bites.',
    price: 189,
    image: '/images/chicken-arrabbiata-pasta.jpg',
    preparation_time: 15,
    availability_status: 'AVAILABLE'
  },
  {
    id: 14,
    category: 'PASTAS',
    food_type: 'NON_VEG',
    item_name: 'Chicken Pink Sauce Pasta',
    description: 'Smooth tomato-cream pink sauce pasta with juicy chicken pieces.',
    price: 209,
    image: '/images/chicken-pink-sauce-pasta.jpg',
    preparation_time: 15,
    availability_status: 'AVAILABLE'
  },

  // ==========================================
  // 3. APPETIZERS AND SIDES
  // ==========================================
  // --- VEG ---
  {
    id: 15,
    category: 'APPETIZERS AND SIDES',
    food_type: 'VEG',
    item_name: 'Classic French Fries',
    description: 'Golden crispy salted potato fries served hot.',
    price: 79,
    image: '/images/classic-french-fries.jpg',
    preparation_time: 8,
    availability_status: 'AVAILABLE'
  },
  {
    id: 16,
    category: 'APPETIZERS AND SIDES',
    food_type: 'VEG',
    item_name: 'Loaded Cheese Fries',
    description: 'Crispy fries smothered in warm melted cheese sauce and herbs.',
    price: 129,
    image: '/images/loaded-cheese-fries.jpg',
    preparation_time: 10,
    availability_status: 'AVAILABLE'
  },
  {
    id: 17,
    category: 'APPETIZERS AND SIDES',
    food_type: 'VEG',
    item_name: 'Classic Nachos',
    description: 'Crunchy corn tortilla chips served with tangy salsa dip.',
    price: 99,
    image: '/images/classic-nachos.jpg',
    preparation_time: 6,
    availability_status: 'AVAILABLE'
  },
  {
    id: 18,
    category: 'APPETIZERS AND SIDES',
    food_type: 'VEG',
    item_name: 'Loaded Nachos',
    description: 'Crispy nachos topped with liquid cheese, jalapenos, and salsa.',
    price: 149,
    image: '/images/loaded-nachos.jpg',
    preparation_time: 8,
    availability_status: 'AVAILABLE'
  },
  {
    id: 19,
    category: 'APPETIZERS AND SIDES',
    food_type: 'VEG',
    item_name: 'Onion Rings',
    description: 'Crispy batter-fried onion rings served with dipping sauce.',
    price: 89,
    image: '/images/onion-rings.jpg',
    preparation_time: 8,
    availability_status: 'AVAILABLE'
  },
  {
    id: 20,
    category: 'APPETIZERS AND SIDES',
    food_type: 'VEG',
    item_name: 'Cheese Balls',
    description: 'Crunchy golden bites filled with warm melted cheese.',
    price: 119,
    image: '/images/cheese-balls.jpg',
    preparation_time: 10,
    availability_status: 'AVAILABLE'
  },
  {
    id: 21,
    category: 'APPETIZERS AND SIDES',
    food_type: 'VEG',
    item_name: 'Veg Spring Rolls',
    description: 'Crispy rolls stuffed with seasoned stir-fried veggies.',
    price: 109,
    image: '/images/veg-spring-rolls.jpg',
    preparation_time: 10,
    availability_status: 'AVAILABLE'
  },
  {
    id: 22,
    category: 'APPETIZERS AND SIDES',
    food_type: 'VEG',
    item_name: 'Paneer Popcorn',
    description: 'Bite-sized crispy spiced paneer cubes served with mayo dip.',
    price: 139,
    image: '/images/paneer-popcorn.jpg',
    preparation_time: 10,
    availability_status: 'AVAILABLE'
  },
  // --- NON-VEG ---
  {
    id: 23,
    category: 'APPETIZERS AND SIDES',
    food_type: 'NON_VEG',
    item_name: 'Chicken Nuggets',
    description: 'Classic crispy golden chicken nuggets served with ketchup.',
    price: 149,
    image: '/images/chicken-nuggets.jpg',
    preparation_time: 10,
    availability_status: 'AVAILABLE'
  },
  {
    id: 24,
    category: 'APPETIZERS AND SIDES',
    food_type: 'NON_VEG',
    item_name: 'Chicken Popcorn',
    description: 'Crunchy bite-sized seasoned chicken pieces.',
    price: 159,
    image: '/images/chicken-popcorn.jpg',
    preparation_time: 10,
    availability_status: 'AVAILABLE'
  },
  {
    id: 25,
    category: 'APPETIZERS AND SIDES',
    food_type: 'NON_VEG',
    item_name: 'Chicken Strips',
    description: 'Tender crispy fried chicken strips with spicy dip.',
    price: 169,
    image: '/images/chicken-strips.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 26,
    category: 'APPETIZERS AND SIDES',
    food_type: 'NON_VEG',
    item_name: 'Chicken Wings',
    description: 'Juicy glazed chicken wings tossed in a flavorful sauce.',
    price: 189,
    image: '/images/chicken-wings.jpg',
    preparation_time: 14,
    availability_status: 'AVAILABLE'
  },
  {
    id: 27,
    category: 'APPETIZERS AND SIDES',
    food_type: 'NON_VEG',
    item_name: 'Chicken Cheese Balls',
    description: 'Crispy meatballs stuffed with minced chicken and melted cheese.',
    price: 169,
    image: '/images/chicken-cheese-balls.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 28,
    category: 'APPETIZERS AND SIDES',
    food_type: 'NON_VEG',
    item_name: 'Chicken Loaded Fries',
    description: 'French fries topped with spiced chicken chunks and cheese sauce.',
    price: 179,
    image: '/images/chicken-loaded-fries.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 29,
    category: 'APPETIZERS AND SIDES',
    food_type: 'NON_VEG',
    item_name: 'Chicken Loaded Nachos',
    description: 'Crunchy nachos layered with grilled chicken, cheese, and salsa.',
    price: 189,
    image: '/images/chicken-loaded-nachos.jpg',
    preparation_time: 10,
    availability_status: 'AVAILABLE'
  },

  // ==========================================
  // 4. COFFEE (Displayed without Veg/Non-Veg subsections)
  // ==========================================
  {
    id: 30,
    category: 'COFFEE',
    food_type: 'VEG',
    item_name: 'Cappuccino',
    description: 'Freshly brewed espresso topped with velvety steamed milk foam.',
    price: 99,
    image: '/images/cappuccino.jpg',
    preparation_time: 5,
    availability_status: 'AVAILABLE'
  },
  {
    id: 31,
    category: 'COFFEE',
    food_type: 'VEG',
    item_name: 'Cafe Latte',
    description: 'Smooth espresso blended with creamy steamed milk.',
    price: 109,
    image: '/images/cafe-latte.jpg',
    preparation_time: 5,
    availability_status: 'AVAILABLE'
  },
  {
    id: 32,
    category: 'COFFEE',
    food_type: 'VEG',
    item_name: 'Iced Mocha',
    description: 'Chilled coffee mixed with rich chocolate syrup and milk over ice.',
    price: 129,
    image: '/images/iced-mocha.jpg',
    preparation_time: 5,
    availability_status: 'AVAILABLE'
  },

  // ==========================================
  // 5. RICE BOWLS
  // ==========================================
  // --- VEG ---
  {
    id: 33,
    category: 'RICE BOWLS',
    food_type: 'VEG',
    item_name: 'Paneer Tikka Rice Bowl',
    description: 'Flavorful rice topped with smoky paneer tikka and mint mayo.',
    price: 169,
    image: '/images/paneer-tikka-rice-bowl.jpg',
    preparation_time: 14,
    availability_status: 'AVAILABLE'
  },
  {
    id: 34,
    category: 'RICE BOWLS',
    food_type: 'VEG',
    item_name: 'Schezwan Rice Bowl',
    description: 'Spicy stir-fried rice tossed with veggies and bold Schezwan sauce.',
    price: 139,
    image: '/images/schezwan-rice-bowl.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 35,
    category: 'RICE BOWLS',
    food_type: 'VEG',
    item_name: 'Teriyaki Veg Rice Bowl',
    description: 'Steamed rice topped with glazed teriyaki veggies and sesame seeds.',
    price: 159,
    image: '/images/teriyaki-veg-rice-bowl.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 36,
    category: 'RICE BOWLS',
    food_type: 'VEG',
    item_name: 'Mexican Rice Bowl',
    description: 'Herbed rice with beans, sweet corn, salsa, and tangy sour cream.',
    price: 169,
    image: '/images/mexican-rice-bowl.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  // --- NON-VEG ---
  {
    id: 37,
    category: 'RICE BOWLS',
    food_type: 'NON_VEG',
    item_name: 'Chicken Tikka Rice Bowl',
    description: 'Spiced rice bowl served with grilled chicken tikka and creamy sauce.',
    price: 189,
    image: '/images/chicken-tikka-rice-bowl.jpg',
    preparation_time: 15,
    availability_status: 'AVAILABLE'
  },
  {
    id: 38,
    category: 'RICE BOWLS',
    food_type: 'NON_VEG',
    item_name: 'Chicken Schezwan Rice Bowl',
    description: 'Wok-tossed spicy Schezwan rice with tender chicken chunks.',
    price: 169,
    image: '/images/chicken-schezwan-rice-bowl.jpg',
    preparation_time: 14,
    availability_status: 'AVAILABLE'
  },
  {
    id: 39,
    category: 'RICE BOWLS',
    food_type: 'NON_VEG',
    item_name: 'Chicken Teriyaki Rice Bowl',
    description: 'Sweet and savory teriyaki glazed chicken served over warm rice.',
    price: 199,
    image: '/images/chicken-teriyaki-rice-bowl.jpg',
    preparation_time: 15,
    availability_status: 'AVAILABLE'
  },
  {
    id: 40,
    category: 'RICE BOWLS',
    food_type: 'NON_VEG',
    item_name: 'Chicken Fried Rice Bowl',
    description: 'Classic street-style fried rice cooked with chicken and spring onions.',
    price: 159,
    image: '/images/chicken-fried-rice-bowl.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },

  // ==========================================
  // 6. BURGERS AND SANDWICHES
  // ==========================================
  // --- VEG ---
  {
    id: 41,
    category: 'BURGERS AND SANDWICHES',
    food_type: 'VEG',
    item_name: 'Classic Veg Burger',
    description: 'Crispy veggie patty with lettuce, tomato, and mayo in a soft bun.',
    price: 99,
    image: '/images/classic-veg-burger.jpg',
    preparation_time: 10,
    availability_status: 'AVAILABLE'
  },
  {
    id: 42,
    category: 'BURGERS AND SANDWICHES',
    food_type: 'VEG',
    item_name: 'Paneer Burger',
    description: 'Spiced crispy paneer patty layered with lettuce and creamy sauce.',
    price: 139,
    image: '/images/paneer-burger.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 43,
    category: 'BURGERS AND SANDWICHES',
    food_type: 'VEG',
    item_name: 'Grilled Cheese Sandwich',
    description: 'Toasted bread filled with generous melted cheddar and mozzarella.',
    price: 99,
    image: '/images/grilled-cheese-sandwich.jpg',
    preparation_time: 8,
    availability_status: 'AVAILABLE'
  },
  {
    id: 44,
    category: 'BURGERS AND SANDWICHES',
    food_type: 'VEG',
    item_name: 'Club Sandwich',
    description: 'Triple-layered toasted sandwich packed with fresh veggies and cheese.',
    price: 129,
    image: '/images/club-sandwich.jpg',
    preparation_time: 10,
    availability_status: 'AVAILABLE'
  },
  // --- NON-VEG ---
  {
    id: 45,
    category: 'BURGERS AND SANDWICHES',
    food_type: 'NON_VEG',
    item_name: 'Chicken Burger',
    description: 'Crunchy spiced chicken patty with fresh lettuce and burger mayo.',
    price: 149,
    image: '/images/chicken-burger.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 46,
    category: 'BURGERS AND SANDWICHES',
    food_type: 'NON_VEG',
    item_name: 'Grilled Chicken Sandwich',
    description: 'Herb-grilled chicken slices with veggies inside toasted bread.',
    price: 149,
    image: '/images/grilled-chicken-sandwich.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },
  {
    id: 47,
    category: 'BURGERS AND SANDWICHES',
    food_type: 'NON_VEG',
    item_name: 'Chicken Cheese Burger',
    description: 'Juicy chicken patty topped with a melted cheese slice in a toasted bun.',
    price: 169,
    image: '/images/chicken-cheese-burger.jpg',
    preparation_time: 12,
    availability_status: 'AVAILABLE'
  },

  // ==========================================
  // 7. BEVERAGES (Displayed without Veg/Non-Veg subsections)
  // ==========================================
  {
    id: 48,
    category: 'BEVERAGES',
    food_type: 'VEG',
    item_name: 'Fresh Lime Soda',
    description: 'Refreshing fizzy lime drink, chilled and lightly spiced.',
    price: 59,
    image: '/images/fresh-lime-soda.jpg',
    preparation_time: 4,
    availability_status: 'AVAILABLE'
  },
  {
    id: 49,
    category: 'BEVERAGES',
    food_type: 'VEG',
    item_name: 'Cold Coffee',
    description: 'Thick, frothy chilled coffee blended with milk and sugar.',
    price: 99,
    image: '/images/cold-coffee.jpg',
    preparation_time: 5,
    availability_status: 'AVAILABLE'
  },
  {
    id: 50,
    category: 'BEVERAGES',
    food_type: 'VEG',
    item_name: 'Chocolate Milkshake',
    description: 'Rich and creamy chocolate milkshake topped with cocoa drizzle.',
    price: 119,
    image: '/images/chocolate-milkshake.jpg',
    preparation_time: 5,
    availability_status: 'AVAILABLE'
  },
  {
    id: 51,
    category: 'BEVERAGES',
    food_type: 'VEG',
    item_name: 'Oreo Milkshake',
    description: 'Thick vanilla shake blended with crushed Oreo cookies.',
    price: 129,
    image: '/images/oreo-milkshake.jpg',
    preparation_time: 5,
    availability_status: 'AVAILABLE'
  },
  {
    id: 52,
    category: 'BEVERAGES',
    food_type: 'VEG',
    item_name: 'Strawberry Milkshake',
    description: 'Sweet and fruity strawberry milkshake served chilled.',
    price: 119,
    image: '/images/strawberry-milkshake.jpg',
    preparation_time: 5,
    availability_status: 'AVAILABLE'
  },
  {
    id: 53,
    category: 'BEVERAGES',
    food_type: 'VEG',
    item_name: 'Iced Lemon Tea',
    description: 'Cool brewed tea infused with zesty lemon over ice.',
    price: 69,
    image: '/images/iced-lemon-tea.jpg',
    preparation_time: 4,
    availability_status: 'AVAILABLE'
  },
  {
    id: 54,
    category: 'BEVERAGES',
    food_type: 'VEG',
    item_name: 'Classic Lemonade',
    description: 'Simple, refreshing homemade-style lemon cooler.',
    price: 59,
    image: '/images/classic-lemonade.jpg',
    preparation_time: 4,
    availability_status: 'AVAILABLE'
  },

  // ==========================================
  // 8. DESSERTS (Displayed without Veg/Non-Veg subsections)
  // ==========================================
  {
    id: 55,
    category: 'DESSERTS',
    food_type: 'VEG',
    item_name: 'Chocolate Brownie',
    description: 'Warm, fudgy chocolate brownie with a crisp top.',
    price: 89,
    image: '/images/chocolate-brownie.jpg',
    preparation_time: 4,
    availability_status: 'AVAILABLE'
  },
  {
    id: 56,
    category: 'DESSERTS',
    food_type: 'VEG',
    item_name: 'Choco Lava Cake',
    description: 'Soft chocolate cake with a warm molten chocolate center.',
    price: 99,
    image: '/images/choco-lava-cake.jpg',
    preparation_time: 6,
    availability_status: 'AVAILABLE'
  },
  {
    id: 57,
    category: 'DESSERTS',
    food_type: 'VEG',
    item_name: 'Chocolate Pastry',
    description: 'Moist layered chocolate sponge pastry with smooth frosting.',
    price: 79,
    image: '/images/chocolate-pastry.jpg',
    preparation_time: 3,
    availability_status: 'AVAILABLE'
  },
  {
    id: 58,
    category: 'DESSERTS',
    food_type: 'VEG',
    item_name: 'Vanilla Ice Cream',
    description: 'Classic creamy vanilla ice cream scoop served chilled.',
    price: 59,
    image: '/images/vanilla-ice-cream.jpg',
    preparation_time: 3,
    availability_status: 'AVAILABLE'
  }
];

// Export menuItems so other files (like index.js) can load and use this list
module.exports = menuItems;
