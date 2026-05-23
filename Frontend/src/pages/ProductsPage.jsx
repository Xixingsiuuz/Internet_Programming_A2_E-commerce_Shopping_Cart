import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../data/api.js'
import { getCurrentUser } from '../data/auth.js'

const emptyProductForm = {
  name: '',
  category: '',
  description: '',
  price: '',
  stock: '',
  imageUrl: '',
}

function ProductsPage() {
  const [products, setProducts] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [formProduct, setFormProduct] = useState(emptyProductForm)
  const [editingProductId, setEditingProductId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const user = getCurrentUser()
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await apiRequest('/api/products')
        setProducts(data.products)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadProducts()
  }, [])

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))].sort(),
    [products],
  )

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    const searchedProducts = term
      ? products.filter((product) =>
          [product.name, product.category, product.description]
            .join(' ')
            .toLowerCase()
            .includes(term),
        )
      : products

    if (selectedCategory === 'all') {
      return searchedProducts
    }

    return searchedProducts.filter(
      (product) => product.category === selectedCategory,
    )
  }, [products, searchTerm, selectedCategory])

  function handleFormChange(event) {
    const { name, value } = event.target
    setFormProduct((currentProduct) => ({ ...currentProduct, [name]: value }))
  }

  function startCreateProduct() {
    setEditingProductId(null)
    setFormProduct(emptyProductForm)
    setMessage('')
    setError('')
  }

  function startEditProduct(product) {
    setEditingProductId(product.id)
    setFormProduct({
      name: product.name,
      category: product.category,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl ?? '',
    })
    setMessage('')
    setError('')
  }

  async function handleSaveProduct(event) {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    setMessage('')

    const payload = {
      ...formProduct,
      price: Number(formProduct.price),
      stock: Number(formProduct.stock),
      imageUrl: formProduct.imageUrl || null,
    }

    try {
      const data = editingProductId
        ? await apiRequest(`/api/products/${editingProductId}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await apiRequest('/api/products', {
            method: 'POST',
            body: JSON.stringify(payload),
          })

      setProducts((currentProducts) => {
        if (editingProductId) {
          return currentProducts.map((product) =>
            product.id === editingProductId ? data.product : product,
          )
        }

        return [...currentProducts, data.product]
      })
      setMessage(editingProductId ? 'Product updated.' : 'Product created.')
      setEditingProductId(null)
      setFormProduct(emptyProductForm)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteProduct(product) {
    const shouldDelete = window.confirm(`Delete product ${product.name}?`)

    if (!shouldDelete) {
      return
    }

    setError('')
    setMessage('')

    try {
      await apiRequest(`/api/products/${product.id}`, { method: 'DELETE' })
      setProducts((currentProducts) =>
        currentProducts.filter((item) => item.id !== product.id),
      )
      if (editingProductId === product.id) {
        startCreateProduct()
      }
      setMessage('Product deleted.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="content-stack">
      <div className="page-header row-header">
        <div>
          <p className="eyebrow">Product entity</p>
          <h2>Products</h2>
          <p>Live search filters products loaded from the database.</p>
        </div>
        {isAdmin && (
          <button type="button" onClick={startCreateProduct}>
            New product
          </button>
        )}
      </div>

      <div className="filter-row">
        <label className="search-box">
          Search products
          <input
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Try audio, desk, USB..."
          />
        </label>
        <label className="search-box category-filter">
          Category
          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isAdmin && (
        <form className="product-form" onSubmit={handleSaveProduct}>
          <div className="form-title">
            <p className="eyebrow">{editingProductId ? 'Update' : 'Create'}</p>
            <h3>{editingProductId ? 'Edit product' : 'New product'}</h3>
          </div>
          <label>
            Name
            <input
              name="name"
              value={formProduct.name}
              onChange={handleFormChange}
              required
            />
          </label>
          <label>
            Category
            <input
              name="category"
              value={formProduct.category}
              onChange={handleFormChange}
              required
            />
          </label>
          <label>
            Price
            <input
              type="number"
              min="0"
              step="0.01"
              name="price"
              value={formProduct.price}
              onChange={handleFormChange}
              required
            />
          </label>
          <label>
            Stock
            <input
              type="number"
              min="0"
              step="1"
              name="stock"
              value={formProduct.stock}
              onChange={handleFormChange}
              required
            />
          </label>
          <label className="wide-field">
            Image URL
            <input
              name="imageUrl"
              value={formProduct.imageUrl}
              onChange={handleFormChange}
              placeholder="/products/example.jpg"
            />
          </label>
          <label className="wide-field">
            Description
            <textarea
              name="description"
              value={formProduct.description}
              onChange={handleFormChange}
              required
            />
          </label>
          <div className="form-actions">
            <button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : editingProductId ? 'Save changes' : 'Create product'}
            </button>
            {editingProductId && (
              <button type="button" className="secondary-button" onClick={startCreateProduct}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {message && <p className="form-success">{message}</p>}
      {error && <p className="form-error">{error}</p>}
      {isLoading && <p className="muted">Loading products...</p>}

      {!isLoading && (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Route</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <img
                      className="product-thumb"
                      src={product.imageUrl || '/vite.svg'}
                      alt={product.name}
                    />
                  </td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>${product.price}</td>
                  <td>{product.stock}</td>
                  <td>
                    <Link to={`/products/${product.id}`}>View</Link>
                  </td>
                  {isAdmin && (
                    <td>
                      <div className="table-actions">
                        <button type="button" onClick={() => startEditProduct(product)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="danger-button"
                          onClick={() => handleDeleteProduct(product)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6}>No products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default ProductsPage
