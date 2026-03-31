export function ProtectedRoute({ allow, fallback, children }) {
  if (!allow) {
    return fallback
  }

  return children
}
