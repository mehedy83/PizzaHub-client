export const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

const unsplash = (id) =>
  `https://images.unsplash.com/${id}?q=80&w=1200&auto=format&fit=crop`;

export const IMAGES = {
  hero: unsplash("photo-1513104890138-7c749659a591"),
  fallback: unsplash("photo-1565299624946-b28f40a0ae38"),
  category: [
    unsplash("photo-1574071318508-1cdbab80d002"),
    unsplash("photo-1593560708920-61dd98c46a4e"),
    unsplash("photo-1604382354936-07c5d9983bd3"),
    unsplash("photo-1628840042765-356cda07504e"),
    unsplash("photo-1565299624946-b28f40a0ae38"),
    unsplash("photo-1513104890138-7c749659a591"),
  ],
};

export const LOCATIONS = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal"];
