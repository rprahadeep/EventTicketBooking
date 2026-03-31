export function Sidebar({ items, currentPage, onNavigate }) {
  return (
    <aside className="sidebar">
      <nav className="stack-sm">
        {items.map((item) => (
          <button
            key={item.key}
            className={`button ${currentPage === item.key ? 'primary' : 'secondary'}`}
            onClick={() => onNavigate(item.key)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  )
}
