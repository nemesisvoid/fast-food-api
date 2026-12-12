import type { CUSTOMIZATION_TYPES } from '../models/menu.customization.model.ts';

// Prices are whole naira: the models only accept integer prices.

export type SeedCategory = { name: string; sortOrder: number };

export type SeedCustomization = {
  name: string;
  price: number;
  customType: (typeof CUSTOMIZATION_TYPES)[number];
};

export type SeedMenu = {
  name: string;
  description: string;
  image: string; // file name in seed/images
  price: number;
  rating: number;
  calories: number;
  category: string; // SeedCategory name
  ingredients: string[];
  customizations: string[]; // SeedCustomization names
};

export const categories: SeedCategory[] = [
  { name: 'Burgers', sortOrder: 1 },
  { name: 'Pizza', sortOrder: 2 },
  { name: 'Burritos', sortOrder: 3 },
  { name: 'Sides', sortOrder: 4 },
];

export const customizations: SeedCustomization[] = [
  // Toppings
  { name: 'Avocado', price: 500, customType: 'topping' },
  { name: 'Bacon', price: 700, customType: 'topping' },
  { name: 'Extra Cheese', price: 400, customType: 'topping' },
  { name: 'Cucumber', price: 200, customType: 'topping' },
  { name: 'Mushrooms', price: 400, customType: 'topping' },
  { name: 'Onions', price: 200, customType: 'topping' },
  { name: 'Tomatoes', price: 250, customType: 'topping' },
  // Sides
  { name: 'Fries', price: 1500, customType: 'side' },
  { name: 'Onion Rings', price: 1800, customType: 'side' },
  { name: 'Mozzarella Sticks', price: 2500, customType: 'side' },
  { name: 'Coleslaw', price: 1000, customType: 'side' },
  { name: 'Salad', price: 2000, customType: 'side' },
];

const burgerExtras = ['Extra Cheese', 'Bacon', 'Onions', 'Tomatoes', 'Fries', 'Onion Rings', 'Coleslaw'];

export const menus: SeedMenu[] = [
  {
    name: 'Classic Cheeseburger',
    description: 'A juicy beef patty with melted cheddar, lettuce, tomato and our house sauce in a toasted bun.',
    image: 'burger-one.png',
    price: 4500,
    rating: 4.6,
    calories: 550,
    category: 'Burgers',
    ingredients: ['Beef patty', 'Cheddar cheese', 'Lettuce', 'Tomato', 'House sauce', 'Brioche bun'],
    customizations: burgerExtras,
  },
  {
    name: 'Double Stack Burger',
    description: 'Two flame-grilled beef patties, double cheese, pickles and caramelised onions.',
    image: 'burger-two.png',
    price: 6500,
    rating: 4.8,
    calories: 820,
    category: 'Burgers',
    ingredients: ['Beef patty', 'Cheddar cheese', 'Pickles', 'Caramelised onions', 'Brioche bun'],
    customizations: [...burgerExtras, 'Avocado', 'Mushrooms'],
  },
  {
    name: 'Pepperoni Pizza',
    description: 'Stone-baked pizza topped with tomato sauce, mozzarella and crispy pepperoni.',
    image: 'pizza-one.png',
    price: 8000,
    rating: 4.7,
    calories: 1100,
    category: 'Pizza',
    ingredients: ['Pizza dough', 'Tomato sauce', 'Mozzarella', 'Pepperoni', 'Oregano'],
    customizations: ['Extra Cheese', 'Mushrooms', 'Onions', 'Tomatoes', 'Bacon', 'Mozzarella Sticks', 'Salad'],
  },
  {
    name: 'Chicken Burrito',
    description: 'Grilled chicken, rice, beans, salsa and sour cream wrapped in a warm flour tortilla.',
    image: 'buritto.png',
    price: 5000,
    rating: 4.5,
    calories: 680,
    category: 'Burritos',
    ingredients: ['Grilled chicken', 'Rice', 'Black beans', 'Salsa', 'Sour cream', 'Flour tortilla'],
    customizations: ['Avocado', 'Extra Cheese', 'Cucumber', 'Tomatoes', 'Onions', 'Fries', 'Coleslaw'],
  },
  {
    name: 'Crispy Fries',
    description: 'Golden, crispy fries lightly salted and served hot.',
    image: 'fries.png',
    price: 1500,
    rating: 4.4,
    calories: 320,
    category: 'Sides',
    ingredients: ['Potatoes', 'Sea salt'],
    customizations: ['Extra Cheese', 'Bacon'],
  },
  {
    name: 'Onion Rings',
    description: 'Thick-cut onion rings in a crunchy golden batter.',
    image: 'onion-rings.png',
    price: 1800,
    rating: 4.3,
    calories: 410,
    category: 'Sides',
    ingredients: ['Onions', 'Batter'],
    customizations: [],
  },
  {
    name: 'Mozzarella Sticks',
    description: 'Breaded mozzarella fried until gooey, with a tomato dipping sauce.',
    image: 'mozarella-sticks.png',
    price: 2500,
    rating: 4.6,
    calories: 450,
    category: 'Sides',
    ingredients: ['Mozzarella', 'Breadcrumbs', 'Tomato dip'],
    customizations: [],
  },
  {
    name: 'Coleslaw',
    description: 'Fresh shredded cabbage and carrot in a creamy dressing.',
    image: 'coleslaw.png',
    price: 1000,
    rating: 4.1,
    calories: 180,
    category: 'Sides',
    ingredients: ['Cabbage', 'Carrot', 'Creamy dressing'],
    customizations: [],
  },
  {
    name: 'Garden Salad',
    description: 'Crisp greens, cucumber, tomato and onion with a light vinaigrette.',
    image: 'salad.png',
    price: 2500,
    rating: 4.2,
    calories: 150,
    category: 'Sides',
    ingredients: ['Lettuce', 'Cucumber', 'Tomato', 'Onion', 'Vinaigrette'],
    customizations: ['Avocado', 'Extra Cheese', 'Bacon'],
  },
];
