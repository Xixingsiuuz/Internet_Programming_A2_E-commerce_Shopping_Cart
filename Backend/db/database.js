import { readFileSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { hashPassword } from '../utils/auth.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const databasePath = join(__dirname, 'a2.sqlite')
const schemaPath = join(__dirname, 'schema.sql')

let db

export function getDb() {
  if (!db) {
    db = new DatabaseSync(databasePath)
    db.exec('PRAGMA foreign_keys = ON;')
  }

  return db
}

export async function initializeDatabase() {
  await mkdir(__dirname, { recursive: true })
  const database = getDb()
  const schema = readFileSync(schemaPath, 'utf8')

  database.exec(schema)
  seedDatabase(database)
}

function seedDatabase(database) {
  const userCount = database.prepare('SELECT COUNT(*) AS count FROM users').get()

  if (userCount.count === 0) {
    const insertUser = database.prepare(`
      INSERT INTO users (name, email, password_hash, role, status)
      VALUES (?, ?, ?, ?, ?)
    `)

    insertUser.run(
      'Admin User',
      'admin@example.com',
      hashPassword('password123'),
      'admin',
      'active',
    )
    insertUser.run(
      'Customer User',
      'customer@example.com',
      hashPassword('password123'),
      'customer',
      'active',
    )
    insertUser.run(
      'Taylor Chen',
      'taylor@example.com',
      hashPassword('password123'),
      'customer',
      'suspended',
    )
  }

  const productCount = database.prepare('SELECT COUNT(*) AS count FROM products').get()

  if (productCount.count === 0) {
    const insertProduct = database.prepare(`
      INSERT INTO products (name, category, description, price_cents, stock, image_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `)

    insertProduct.run(
      'Noise Cancelling Headphones',
      'Audio',
      'Wireless headphones with active noise cancelling and long battery life.',
      18900,
      18,
      '/products/noise-cancelling-headphones.jpg',
    )
    insertProduct.run(
      'Smart Desk Lamp',
      'Home Office',
      'Adjustable LED lamp with focus, reading, and night light modes.',
      7200,
      34,
      '/products/smart-desk-lamp.png',
    )
    insertProduct.run(
      'USB-C Travel Hub',
      'Accessories',
      'Compact hub with HDMI, USB-A, SD card, and fast pass-through charging.',
      5900,
      26,
      '/products/usb-c-travel-hub.jpg',
    )
    insertProduct.run(
      'Ergonomic Keyboard',
      'Accessories',
      'Split keyboard layout designed for comfortable long study sessions.',
      11800,
      11,
      '/products/ergonomic-keyboard.png',
    )
  }

  const demoCustomer = database
    .prepare('SELECT id FROM users WHERE email = ? AND status = ?')
    .get('customer@example.com', 'active')

  if (!demoCustomer) {
    return
  }

  const cart = ensureActiveCart(database, demoCustomer.id)
  const cartItemCount = database
    .prepare('SELECT COUNT(*) AS count FROM cart_items WHERE cart_id = ?')
    .get(cart.id)
  const headphones = database
    .prepare('SELECT id FROM products WHERE name = ?')
    .get('Noise Cancelling Headphones')
  const travelHub = database
    .prepare('SELECT id FROM products WHERE name = ?')
    .get('USB-C Travel Hub')

  if (cartItemCount.count === 0 && headphones && travelHub) {
    const insertItem = database.prepare(`
      INSERT INTO cart_items (cart_id, product_id, quantity)
      VALUES (?, ?, ?)
    `)

    insertItem.run(cart.id, headphones.id, 1)
    insertItem.run(cart.id, travelHub.id, 2)
  }
}

export function ensureActiveCart(database, userId) {
  const existingCart = database
    .prepare('SELECT * FROM shopping_carts WHERE user_id = ? AND status = ?')
    .get(userId, 'active')

  if (existingCart) {
    return existingCart
  }

  const result = database
    .prepare('INSERT INTO shopping_carts (user_id, status) VALUES (?, ?)')
    .run(userId, 'active')

  return database
    .prepare('SELECT * FROM shopping_carts WHERE id = ?')
    .get(result.lastInsertRowid)
}
