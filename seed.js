const mongoose = require('mongoose');
const Pizza = require('./models/Pizza');

const pizzas = [
  // ===== VEGETARIAN =====
  { name: 'Margherita', price: 199, category: 'Vegetarian',
    description: 'Classic San Marzano tomato sauce, fresh mozzarella, basil, olive oil.',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800' },
  { name: 'Paneer Tikka', price: 329, category: 'Vegetarian',
    description: 'Tandoori-spiced paneer, capsicum, onion, mint mayo drizzle, mozzarella.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },
  { name: 'Veggie Supreme', price: 299, category: 'Vegetarian',
    description: 'Capsicum, onion, sweet corn, black olives, tomato, jalapeño, mozzarella.',
    image: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800' },
  { name: 'Farmhouse', price: 349, category: 'Vegetarian',
    description: 'Mushroom, capsicum, onion, tomato, sweet corn, extra mozzarella.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800' },
  { name: 'Corn & Cheese', price: 249, category: 'Vegetarian',
    description: 'Sweet corn, mozzarella, oregano, butter, a comfort classic.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800' },
  { name: 'Paneer Makhani', price: 359, category: 'Vegetarian',
    description: 'Makhani sauce, paneer, onion, capsicum, coriander, mozzarella.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },

  // ===== VEGAN =====
  { name: 'Vegan Margherita', price: 279, category: 'Vegan',
    description: 'Cashew cheese, tomato, basil, olive oil — 100% plant-based.',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800' },
  { name: 'Marinara', price: 229, category: 'Vegan',
    description: 'Tomato, garlic, oregano, basil — no cheese, pure Naples tradition.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },

  // ===== NON-VEG (chicken) =====
  { name: 'Chicken Tikka', price: 379, category: 'Spicy',
    description: 'Tandoori chicken tikka, onion, capsicum, mint mayo, mozzarella.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },
  { name: 'Butter Chicken', price: 399, category: 'Gourmet',
    description: 'Makhani sauce, shredded tandoori chicken, onion, coriander.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },
  { name: 'Pepperoni Classic', price: 359, category: 'Gourmet',
    description: 'Chicken pepperoni, mozzarella, oregano, tomato sauce.',
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800' },
  { name: 'BBQ Chicken', price: 369, category: 'Gourmet',
    description: 'Smoky BBQ sauce, grilled chicken, red onion, gouda, coriander.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },
  { name: 'Chicken Keema', price: 389, category: 'Spicy',
    description: 'Spiced keema, onion, green chilli, mozzarella, coriander.',
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800' },

  // ===== SPICY =====
  { name: 'Diavola', price: 349, category: 'Spicy',
    description: 'Spicy salami, chilli flakes, roasted peppers, hot honey drizzle.',
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800' },
  { name: 'Peri Peri Paneer', price: 329, category: 'Spicy',
    description: 'Peri peri paneer, onion, capsicum, jalapeño, mozzarella.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },
  { name: 'Nduja Bomb', price: 419, category: 'Spicy',
    description: 'Calabrian nduja, stracciatella, chilli oil, basil, sesame crust.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },

  // ===== DESSERT =====
  { name: 'Nutella & Strawberry', price: 279, category: 'Dessert',
    description: 'Nutella, fresh strawberries, powdered sugar, hazelnut crumble.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },
  { name: 'Gulab Jamun Pizza', price: 249, category: 'Dessert',
    description: 'Gulab jamun pieces, rabri drizzle, pistachio crumble.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800' },
];

(async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/pizzastore');
    await Pizza.deleteMany({});
    const inserted = await Pizza.insertMany(pizzas);
    console.log(`✅ Seeded ${inserted.length} Indian pizzas`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
})();