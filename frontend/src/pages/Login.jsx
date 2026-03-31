export function Login({ form, loading, onChange, onSubmit, onSwitch }) {
  return (
    <section className="panel auth-panel">
      <div className="stack">
        <div className="stack-sm">
          <h2>Login</h2>
          <p className="muted">Use your customer or organizer account.</p>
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

          <button className="button primary" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <button className="button secondary" onClick={onSwitch}>
          Need an account? Register
        </button>
      </div>
    </section>
  )
}
