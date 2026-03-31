export function Register({ form, loading, onChange, onSubmit, onSwitch }) {
  return (
    <section className="panel auth-panel">
      <div className="stack">
        <div className="stack-sm">
          <h2>Register</h2>
          <p className="muted">Choose a customer or organizer role.</p>
        </div>

        <form className="stack" onSubmit={onSubmit}>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => onChange('email', event.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => onChange('password', event.target.value)}
              required
            />
          </label>

          <label>
            Role
            <select value={form.role} onChange={(event) => onChange('role', event.target.value)}>
              <option value="customer">Customer</option>
              <option value="organizer">Organizer</option>
            </select>
          </label>

          <button className="button primary" type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>

        <button className="button secondary" onClick={onSwitch}>
          Already have an account? Login
        </button>
      </div>
    </section>
  )
}
