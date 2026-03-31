export function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <div>
        <p className="eyebrow">Mini Project</p>
        <h1>Ticket Booking Dashboard</h1>
      </div>

      <div className="stack-sm align-end">
        {user ? (
          <>
            <p>
              <strong>{user.email}</strong>
            </p>
            <p className="muted">{user.role}</p>
            <button className="button secondary" onClick={onLogout}>
              Sign out
            </button>
          </>
        ) : (
          <p className="muted">Sign in to book tickets or create events.</p>
        )}
      </div>
    </header>
  )
}
