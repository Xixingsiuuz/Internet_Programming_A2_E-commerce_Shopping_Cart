# E-commerce Shopping Cart App Project Overview

This project is an advanced full-stack single-page e-commerce shopping cart application for Internet Programming Assignment 2. It uses a modern React frontend, an Express backend, JWT-based authentication, password hashing, and a SQLite database.

The application contains functions such as register, log in, browse products, search and filter products, view product details, add products to a shopping cart, and manage cart items. Admin users have privilege functions, including product CRUD, user management, and viewing all customer shopping carts.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | Node.js, Express |
| Database | SQLite |
| Authentication | JWT token |
| Password Security | Node.js `crypto` password hashing |
| Styling | CSS |

## Project Structure

```txt
A2/
  Backend/
    db/
      a2.sqlite
      database.js
      schema.sql
    utils/
      auth.js
    index.js
    package.json

  Frontend/
    public/
      products/
    src/
      components/
      data/
      pages/
    package.json

  README.md
```

## How to Run the Project

Install dependencies for both frontend and backend:

```bash
npm.cmd --prefix Backend install
npm.cmd --prefix Frontend install
```

Start the backend server:

```bash
npm.cmd --prefix Backend run dev
```

Start the frontend development server in another terminal:

```bash
npm.cmd --prefix Frontend run dev
```

Or:
```
npm run dev
```

## Test Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `password123` |
| Customer | `customer@example.com` | `password123` |
| Customer | Other Existing Accounts | `12345678` |

Users can also create new customer accounts through the registration page.

## Main Features

### 1. Registration and Login

Users can register a new customer account and log in with email and password.

### 2. Product Browsing, Live Search, and Category Filter

Products are loaded from the database through the backend API. The product page supports live search and category filtering.

### 3. Shopping Cart CRUD

Customers can perform full CRUD operations on their shopping cart:

| CRUD | Feature |
|---|---|
| Create | Add product to cart |
| Read | View current cart |
| Update | Increase or decrease item quantity |
| Delete | Remove item from cart |

Admin users do not have their own shopping cart.  
Relevant files:

```txt
Frontend/src/pages/ProductDetailPage.jsx
Frontend/src/pages/CartPage.jsx
Backend/index.js
```

### 4. Admin Product Management

Admin users can create, edit, and delete products. These actions update the products stored in the database.

Relevant API endpoints:

```txt
POST /api/products
PUT /api/products/:id
DELETE /api/products/:id
```

Relevant file:

```txt
Frontend/src/pages/ProductsPage.jsx
```

### 5. Admin User Management

Admin users can view all user accounts information.  
Admin users can delete customer accounts. Admin accounts are protected and cannot be deleted.

Relevant files:

```txt
Frontend/src/pages/AdminUsersPage.jsx
Backend/index.js
```

### 6. Admin View All Customer Shopping Carts

Admin users can view all customer shopping carts, including customer information, cart items, quantities, subtotals, and total cart value.

Relevant files:

```txt
Frontend/src/pages/AdminCartsPage.jsx
Backend/index.js
```

### 7. Role-Based Access Control

The application uses role-based access control to separate customer and admin functionality.

Customers can:

- Browse products
- Search and filter products
- View product details
- Add products to cart
- Manage their own cart

Admins can:

- Manage products
- View users
- Delete customer accounts
- View all customer shopping carts

Protected frontend route logic is handled in:

```txt
Frontend/src/components/ProtectedRoute.jsx   
```    
Backend role checks are handled in:

```txt
Backend/index.js
```
## Product Images

Product images are stored in:

```txt
Frontend/public/products
```
Do not save Windows absolute file paths in the database.

## Contribution Table

| Team Member | Contribution Area | Detailed Contribution |
|---|---|---|
| Yu Wang 14411767 | Authentication and Account Module | Responsible for the registration and login workflow, including frontend forms and backend authentication APIs. Demonstrated password hashing, JWT token generation, token storage, and protected API access. Also explained why plaintext passwords should not be stored. |
| Minkun He 24897086 | Customer Product and Shopping Cart Module | Responsible for the customer shopping experience, including product listing, live search, category filtering, product detail view, adding products to cart, updating cart quantities, and removing cart items. Demonstrated full CRUD operations for the shopping cart. |
| Shuntian Shi 25545043 | Admin Management Module | Developed admin-only features, including product CRUD management, user management, customer account deletion, viewing stored password hashes, and viewing all customer shopping carts. Also demonstrated role-based access control to prevent customers from accessing admin functions. |
