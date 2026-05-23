export const products = [
  {
    id: 1,
    name: 'Noise Cancelling Headphones',
    category: 'Audio',
    price: 189,
    stock: 18,
    imageUrl: '/products/noise-cancelling-headphones.jpg',
    description: 'Wireless headphones with active noise cancelling and long battery life.',
  },
  {
    id: 2,
    name: 'Smart Desk Lamp',
    category: 'Home Office',
    price: 72,
    stock: 34,
    imageUrl: '/products/smart-desk-lamp.png',
    description: 'Adjustable LED lamp with focus, reading, and night light modes.',
  },
  {
    id: 3,
    name: 'USB-C Travel Hub',
    category: 'Accessories',
    price: 59,
    stock: 26,
    imageUrl: '/products/usb-c-travel-hub.jpg',
    description: 'Compact hub with HDMI, USB-A, SD card, and fast pass-through charging.',
  },
  {
    id: 4,
    name: 'Ergonomic Keyboard',
    category: 'Accessories',
    price: 118,
    stock: 11,
    imageUrl: '/products/ergonomic-keyboard.png',
    description: 'Split keyboard layout designed for comfortable long study sessions.',
  },
]

export const cartItems = [
  { id: 'c-001', productId: 1, quantity: 1 },
  { id: 'c-002', productId: 3, quantity: 2 },
]

export const users = [
  {
    id: 'u-001',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin',
    status: 'Active',
    cartItems: 0,
  },
  {
    id: 'u-002',
    name: 'Customer User',
    email: 'customer@example.com',
    role: 'customer',
    status: 'Active',
    cartItems: 3,
  },
  {
    id: 'u-003',
    name: 'Taylor Chen',
    email: 'taylor@example.com',
    role: 'customer',
    status: 'Suspended',
    cartItems: 1,
  },
]
