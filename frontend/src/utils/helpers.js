export const CATEGORIES = ["Bakery", "Prepared Meals", "Fruits & Vegetables", "Groceries", "Beverages", "Other"];
export const QUANTITY_UNITS = ["Items", "Packs", "Meals", "Kg", "Boxes", "Bags", "Bottles"];
export const LOCATIONS = ["Colombo", "Nugegoda", "Kandy", "Galle", "Negombo", "Maharagama", "Dehiwala"];

export const formatDate = (dateValue) =>
  new Intl.DateTimeFormat("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateValue));

export const toIsoDateTime = (localDateTime) => new Date(localDateTime).toISOString();

export const toDateTimeLocal = (dateValue) => {
  const date = new Date(dateValue);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

export const isExpired = (donation) => donation.status === "AVAILABLE" && (new Date(donation.availableUntil) <= new Date() || (donation.expiresAt && new Date(donation.expiresAt) <= new Date()));

export const getCategoryIcon = (category) =>
  ({
    Bakery: "🥖",
    "Prepared Meals": "🍛",
    "Fruits & Vegetables": "🥬",
    Groceries: "🛍️",
    Beverages: "🧃",
    Other: "🍽️",
  })[category] || "🍽️";

export const initialFormValues = {
  providerName: "",
  foodName: "",
  category: "",
  quantity: "",
  quantityUnit: "",
  location: "",
  contactNumber: "",
  availableUntil: "",
  expiresAt: "",
  description: "",
};

export const validateDonationForm = (values) => {
  const errors = {};
  if (!values.providerName.trim()) errors.providerName = "Please enter the food provider name.";
  else if (values.providerName.trim().length > 80) errors.providerName = "Provider name cannot exceed 80 characters.";
  if (!values.foodName.trim()) errors.foodName = "Please enter the food name.";
  else if (values.foodName.trim().length > 100) errors.foodName = "Food name cannot exceed 100 characters.";
  if (!values.category) errors.category = "Please select a food category.";
  if (!values.quantity || !Number.isInteger(Number(values.quantity)) || Number(values.quantity) < 1 || Number(values.quantity) > 100000) errors.quantity = "Enter a whole number between 1 and 100000.";
  if (!values.quantityUnit) errors.quantityUnit = "Please select a quantity unit.";
  if (!values.location.trim()) errors.location = "Please enter a pickup location.";
  else if (values.location.trim().length > 150) errors.location = "Pickup location cannot exceed 150 characters.";
  if (!/^07\d{8}$/.test(values.contactNumber)) {
    errors.contactNumber = "Enter exactly 10 digits, starting with 07.";
  }
  if (!values.availableUntil) errors.availableUntil = "Please select when the food will be available until.";
  else if (Number.isNaN(new Date(values.availableUntil).getTime()) || new Date(values.availableUntil) <= new Date()) errors.availableUntil = "Available-until time must be in the future.";
  if (!values.expiresAt) errors.expiresAt = "Please enter the food expiry date.";
  else if (Number.isNaN(new Date(values.expiresAt).getTime()) || new Date(values.expiresAt) <= new Date()) errors.expiresAt = "Food expiry date must be in the future.";
  else if (values.availableUntil && new Date(values.availableUntil) > new Date(values.expiresAt)) errors.expiresAt = "Pickup must end before the food expiry date.";
  if (!values.description.trim()) errors.description = "Please enter a description.";
  else if (values.description.trim().length > 300) errors.description = "Description cannot exceed 300 characters.";
  return errors;
};
