// Shared values used across the client

export const CATEGORIES = [
  {
    name: "Classic Pizzas",
    emoji: "🍕",
    description: "Margherita, pepperoni and the timeless favourites.",
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80&auto=format&fit=crop",
  },
  {
    name: "Vegetarian Pizzas",
    emoji: "🥬",
    description: "Garden-fresh veggies on golden crusts.",
    image: "https://images.unsplash.com/photo-1595854341625-f33ee10dbf94?w=600&q=80&auto=format&fit=crop",
  },
  {
    name: "Meat Lovers",
    emoji: "🥓",
    description: "Loaded with sausage, chicken and beef.",
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=600&q=80&auto=format&fit=crop",
  },
  {
    name: "Specialty / Gourmet Pizzas",
    emoji: "✨",
    description: "Truffle, four-cheese and chef specials.",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80&auto=format&fit=crop",
  },
  {
    name: "Sides & Appetizers",
    emoji: "🍗",
    description: "Wings, fries and garlic bites to share.",
    image: "https://images.unsplash.com/photo-1608039755401-742074f0548d?w=600&q=80&auto=format&fit=crop",
  },
  {
    name: "Beverages & Desserts",
    emoji: "🥤",
    description: "Cool drinks and sweet endings.",
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&q=80&auto=format&fit=crop",
  },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

// Where each role lands after login
export const dashboardPathFor = (role) => {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
};

// Format a number as a price
export const formatPrice = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(value) || 0);

// Shown on the Subscription page. Must match the monthly price created in the Stripe dashboard.
export const PREMIUM_PRICE_LABEL = "$9.99";
export const FREE_ITEM_LIMIT = 3;
