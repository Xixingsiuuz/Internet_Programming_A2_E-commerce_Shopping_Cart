import cors from 'cors'
import express from 'express'
import { ensureActiveCart, getDb, initializeDatabase } from './db/database.js'
import { hashPassword, signToken, verifyPassword, verifyToken } from './utils/auth.js'

const app = express()
const PORT = process.env.PORT ?? 4000

app.use(cors({ origin: ['http://127.0.0.1:5173', 'http://127.0.0.1:5174'] }))
app.use(express.json())

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.created_at,
  }
}

function toAdminUser(user) {
  return {
    ...toPublicUser(user),
    passwordHash: user.password_hash,
    cartItems: user.cart_items ?? 0,
  }
}

function toProduct(product) {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    description: product.description,
    price: product.price_cents / 100,
    priceCents: product.price_cents,
    stock: product.stock,
    imageUrl: product.image_url,
  }
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' })
  }

  try {
    const payload = verifyToken(token)
    const user = getDb()
      .prepare('SELECT * FROM users WHERE id = ? AND status = ?')
      .get(Number(payload.sub), 'active')

    if (!user) {
      return res.status(401).json({ message: 'User is not active' })
    }

    req.user = user
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' })
  }

  next()
}

function requireCustomer(req, res, next) {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ message: 'Customer access required' })
  }

  next()
}

function getCartResponse(userId) {
  const database = getDb()
  const cart = ensureActiveCart(database, userId)
  const items = database
    .prepare(`
      SELECT
        ci.id,
        ci.quantity,
        p.id AS product_id,
        p.name,
        p.category,
        p.price_cents,
        p.stock
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      WHERE ci.cart_id = ?
      ORDER BY ci.created_at DESC
    `)
    .all(cart.id)

  const mappedItems = items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    subtotal: (item.price_cents * item.quantity) / 100,
    product: {
      id: item.product_id,
      name: item.name,
      category: item.category,
      price: item.price_cents / 100,
      stock: item.stock,
    },
  }))

  return {
    id: cart.id,
    userId: cart.user_id,
    status: cart.status,
    items: mappedItems,
    total: mappedItems.reduce((sum, item) => sum + item.subtotal, 0),
  }
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'a2-ecommerce-api' })
})

app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({
      message: 'Name, email, and a password of at least 8 characters are required',
    })
  }

  try {
    const database = getDb()
    const result = database
      .prepare(`
        INSERT INTO users (name, email, password_hash, role, status)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(name.trim(), email.trim().toLowerCase(), hashPassword(password), 'customer', 'active')
    const user = database.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid)
    const token = signToken(user)

    ensureActiveCart(database, user.id)
    res.status(201).json({ user: toPublicUser(user), token })
  } catch (error) {
    if (error.code === 'ERR_SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ message: 'Email is already registered' })
    }

    res.status(500).json({ message: 'Could not register user' })
  }
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body
  const user = getDb()
    .prepare('SELECT * FROM users WHERE email = ?')
    .get(email?.trim().toLowerCase())

  if (!user || user.status !== 'active' || !verifyPassword(password ?? '', user.password_hash)) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  res.json({ user: toPublicUser(user), token: signToken(user) })
})

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: toPublicUser(req.user) })
})

app.get('/api/products', (req, res) => {
  const search = req.query.search?.trim()
  const products = search
    ? getDb()
        .prepare(`
          SELECT * FROM products
          WHERE name LIKE ? OR category LIKE ? OR description LIKE ?
          ORDER BY name
        `)
        .all(`%${search}%`, `%${search}%`, `%${search}%`)
    : getDb().prepare('SELECT * FROM products ORDER BY name').all()

  res.json({ products: products.map(toProduct) })
})

app.post('/api/products', requireAuth, requireAdmin, (req, res) => {
  const { name, category, description, price, stock, imageUrl } = req.body

  if (!name || !category || !description || Number(price) < 0 || Number(stock) < 0) {
    return res.status(400).json({ message: 'Valid product details are required' })
  }

  const result = getDb()
    .prepare(`
      INSERT INTO products (name, category, description, price_cents, stock, image_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(
      name.trim(),
      category.trim(),
      description.trim(),
      Math.round(Number(price) * 100),
      Number(stock),
      imageUrl ?? null,
    )
  const product = getDb().prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid)

  res.status(201).json({ product: toProduct(product) })
})

app.get('/api/products/:id', (req, res) => {
  const product = getDb().prepare('SELECT * FROM products WHERE id = ?').get(req.params.id)

  if (!product) {
    return res.status(404).json({ message: 'Product not found' })
  }

  res.json({ product: toProduct(product) })
})

app.put('/api/products/:id', requireAuth, requireAdmin, (req, res) => {
  const { name, category, description, price, stock, imageUrl } = req.body
  const result = getDb()
    .prepare(`
      UPDATE products
      SET name = ?, category = ?, description = ?, price_cents = ?, stock = ?, image_url = ?
      WHERE id = ?
    `)
    .run(
      name?.trim(),
      category?.trim(),
      description?.trim(),
      Math.round(Number(price) * 100),
      Number(stock),
      imageUrl ?? null,
      req.params.id,
    )

  if (result.changes === 0) {
    return res.status(404).json({ message: 'Product not found' })
  }

  const product = getDb().prepare('SELECT * FROM products WHERE id = ?').get(req.params.id)
  res.json({ product: toProduct(product) })
})

app.delete('/api/products/:id', requireAuth, requireAdmin, (req, res) => {
  const result = getDb().prepare('DELETE FROM products WHERE id = ?').run(req.params.id)

  if (result.changes === 0) {
    return res.status(404).json({ message: 'Product not found' })
  }

  res.status(204).send()
})

app.get('/api/cart', requireAuth, requireCustomer, (req, res) => {
  res.json({ cart: getCartResponse(req.user.id) })
})

app.post('/api/cart/items', requireAuth, requireCustomer, (req, res) => {
  const productId = Number(req.body.productId)
  const quantity = Number(req.body.quantity ?? 1)
  const database = getDb()
  const product = database.prepare('SELECT * FROM products WHERE id = ?').get(productId)

  if (!product || quantity <= 0 || quantity > product.stock) {
    return res.status(400).json({ message: 'Valid product and quantity are required' })
  }

  const cart = ensureActiveCart(database, req.user.id)

  database
    .prepare(`
      INSERT INTO cart_items (cart_id, product_id, quantity)
      VALUES (?, ?, ?)
      ON CONFLICT(cart_id, product_id)
      DO UPDATE SET quantity = quantity + excluded.quantity
    `)
    .run(cart.id, productId, quantity)

  res.status(201).json({ cart: getCartResponse(req.user.id) })
})

app.put('/api/cart/items/:itemId', requireAuth, requireCustomer, (req, res) => {
  const quantity = Number(req.body.quantity)

  if (quantity <= 0) {
    return res.status(400).json({ message: 'Quantity must be greater than zero' })
  }

  const result = getDb()
    .prepare(`
      UPDATE cart_items
      SET quantity = ?
      WHERE id = ?
        AND cart_id = (
          SELECT id FROM shopping_carts WHERE user_id = ? AND status = 'active'
        )
    `)
    .run(quantity, req.params.itemId, req.user.id)

  if (result.changes === 0) {
    return res.status(404).json({ message: 'Cart item not found' })
  }

  res.json({ cart: getCartResponse(req.user.id) })
})

app.delete('/api/cart/items/:itemId', requireAuth, requireCustomer, (req, res) => {
  const result = getDb()
    .prepare(`
      DELETE FROM cart_items
      WHERE id = ?
        AND cart_id = (
          SELECT id FROM shopping_carts WHERE user_id = ? AND status = 'active'
        )
    `)
    .run(req.params.itemId, req.user.id)

  if (result.changes === 0) {
    return res.status(404).json({ message: 'Cart item not found' })
  }

  res.status(204).send()
})

app.get('/api/admin/users', requireAuth, requireAdmin, (req, res) => {
  const users = getDb()
    .prepare(`
      SELECT
        u.*,
        COALESCE(SUM(ci.quantity), 0) AS cart_items
      FROM users u
      LEFT JOIN shopping_carts sc ON sc.user_id = u.id AND sc.status = 'active'
      LEFT JOIN cart_items ci ON ci.cart_id = sc.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `)
    .all()

  res.json({ users: users.map(toAdminUser) })
})

app.delete('/api/admin/users/:id', requireAuth, requireAdmin, (req, res) => {
  const userId = Number(req.params.id)

  if (userId === req.user.id) {
    return res.status(400).json({ message: 'Admin cannot delete their own account' })
  }

  const user = getDb().prepare('SELECT * FROM users WHERE id = ?').get(userId)

  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  if (user.role !== 'customer') {
    return res.status(403).json({ message: 'Only customer accounts can be deleted' })
  }

  getDb().prepare('DELETE FROM users WHERE id = ?').run(userId)
  res.status(204).send()
})

app.get('/api/admin/carts', requireAuth, requireAdmin, (req, res) => {
  const rows = getDb()
    .prepare(`
      SELECT
        sc.id AS cart_id,
        sc.status AS cart_status,
        u.id AS user_id,
        u.name AS user_name,
        u.email AS user_email,
        ci.id AS item_id,
        ci.quantity,
        p.id AS product_id,
        p.name AS product_name,
        p.price_cents
      FROM shopping_carts sc
      JOIN users u ON u.id = sc.user_id
      LEFT JOIN cart_items ci ON ci.cart_id = sc.id
      LEFT JOIN products p ON p.id = ci.product_id
      WHERE u.role = 'customer'
      ORDER BY u.name, sc.id
    `)
    .all()

  const carts = rows.reduce((acc, row) => {
    if (!acc[row.cart_id]) {
      acc[row.cart_id] = {
        id: row.cart_id,
        status: row.cart_status,
        user: {
          id: row.user_id,
          name: row.user_name,
          email: row.user_email,
        },
        items: [],
        total: 0,
      }
    }

    if (row.item_id) {
      const subtotal = (row.price_cents * row.quantity) / 100
      acc[row.cart_id].items.push({
        id: row.item_id,
        quantity: row.quantity,
        subtotal,
        product: {
          id: row.product_id,
          name: row.product_name,
          price: row.price_cents / 100,
        },
      })
      acc[row.cart_id].total += subtotal
    }

    return acc
  }, {})

  res.json({ carts: Object.values(carts) })
})

await initializeDatabase()

app.listen(PORT, () => {
  console.log(`API server listening on http://127.0.0.1:${PORT}`)
})
