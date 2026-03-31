import { useEffect, useState } from 'react'
import { deleteUser, getRevenueReport, getUsers } from '../api/adminApi'
import { formatCurrency } from '../utils/formatCurrency'

export function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [report, setReport] = useState({ total: 0, count: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadAdminData()
  }, [])

  async function loadAdminData() {
    setLoading(true)
    setError('')

    try {
      const [userList, revenue] = await Promise.all([getUsers(), getRevenueReport()])
      setUsers(userList)
      setReport({
        total: revenue.total || 0,
        count: revenue.count || 0,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDeleteUser(userId) {
    try {
      await deleteUser(userId)
      await loadAdminData()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="panel">
      <div className="stack">
        <div className="stack-sm">
          <h2>Admin Dashboard</h2>
          <p className="muted">Manage users and review revenue stats from the backend admin endpoints.</p>
        </div>

        {error ? <div className="notice error">{error}</div> : null}

        <div className="row">
          <div className="card metric-card">
            <strong>Total Revenue</strong>
            <span>{formatCurrency(report.total || 0)}</span>
          </div>
          <div className="card metric-card">
            <strong>Successful Payments</strong>
            <span>{report.count || 0}</span>
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading admin data...</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>
                      <button className="button secondary" onClick={() => handleDeleteUser(user.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
