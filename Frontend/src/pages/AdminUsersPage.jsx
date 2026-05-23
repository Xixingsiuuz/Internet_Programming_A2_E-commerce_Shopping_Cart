import { useEffect, useState } from 'react'
import { apiRequest } from '../data/api.js'

function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [deletingUserId, setDeletingUserId] = useState(null)

  useEffect(() => {
    async function loadUsers() {
      try {
        const data = await apiRequest('/api/admin/users')
        setUsers(data.users)
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadUsers()
  }, [])

  async function handleDeleteUser(user) {
    const shouldDelete = window.confirm(`Delete customer account ${user.email}?`)

    if (!shouldDelete) {
      return
    }

    setError('')
    setDeletingUserId(user.id)

    try {
      await apiRequest(`/api/admin/users/${user.id}`, {
        method: 'DELETE',
      })
      setUsers((currentUsers) => currentUsers.filter((item) => item.id !== user.id))
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingUserId(null)
    }
  }

  return (
    <section className="content-stack">
      <div className="page-header row-header">
        <div>
          <p className="eyebrow">Admin route</p>
          <h2>User management</h2>
          <p>Admin can view user accounts and the stored password hash.</p>
        </div>
        <button type="button">New user</button>
      </div>

      <p className="form-success">
        Passwords are stored as hashes. The original password cannot be recovered.
      </p>

      {isLoading && <p className="muted">Loading users...</p>}
      {error && <p className="form-error">{error}</p>}

      {!isLoading && !error && (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Password hash</th>
                <th>Role</th>
                <th>Status</th>
                <th>Cart items</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <code className="hash-value">{user.passwordHash}</code>
                  </td>
                  <td>{user.role}</td>
                  <td>{user.status}</td>
                  <td>{user.cartItems}</td>
                  <td>
                    {user.role === 'customer' ? (
                      <button
                        type="button"
                        className="danger-button"
                        onClick={() => handleDeleteUser(user)}
                        disabled={deletingUserId === user.id}
                      >
                        {deletingUserId === user.id ? 'Deleting...' : 'Delete'}
                      </button>
                    ) : (
                      <span className="muted">Protected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default AdminUsersPage
