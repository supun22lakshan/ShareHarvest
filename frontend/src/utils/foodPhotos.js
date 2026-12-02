const FOOD_DONATION_PHOTOS = {
  Bakery: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=85",
  "Prepared Meals": "https://images.unsplash.com/photo-1628717341663-0007b0ee2597?auto=format&fit=crop&w=1000&q=85",
  "Fruits & Vegetables": "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=85",
  Groceries: "https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?auto=format&fit=crop&w=1000&q=85",
  Beverages: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1000&q=85",
  Other: "https://images.unsplash.com/photo-1593113616828-6f22bca04804?auto=format&fit=crop&w=1000&q=85",
};

export function getFoodDonationPhoto(category) {
  return FOOD_DONATION_PHOTOS[category] || FOOD_DONATION_PHOTOS.Other;
}
