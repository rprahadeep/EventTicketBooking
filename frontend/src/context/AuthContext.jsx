import { createContext, useEffect, useMemo, useState } from 'react'
import { getMe, login, register } from '../api/authApi'
import { clearToken, getToken, setToken as storeToken } from '../utils/token'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getToken())
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authMessage, setAuthMessage] = useState('')

  useEffect(() => {
    if (!token) {
      clearToken()
      setUser(null)
      return
    }

    storeToken(token)
    loadCurrentUser()
  }, [token])

  async function loadCurrentUser() {
    try {
      const data = await getMe()
      setUser(data)
    } catch (err) {
      clearToken()
      setToken('')
      setUser(null)
      setAuthError(err.message)
    }
  }

  function clearAuthFeedback() {
    setAuthError('')
    setAuthMessage('')
  }

  async function handleLogin(credentials) {
    clearAuthFeedback()
    setAuthLoading(true)

    try {
      const data = await login(credentials)
      setToken(data.access_token)
      setAuthMessage('Signed in successfully.')
      return true
    } catch (err) {
      setAuthError(err.message)
      return false
    } finally {
      setAuthLoading(false)
    }
  }

  async function handleRegister(payload) {
    clearAuthFeedback()
    setAuthLoading(true)

    try {
      await register(payload)
      setAuthMessage('Account created. You can sign in now.')
      return true
    } catch (err) {
      setAuthError(err.message)
      return false
    } finally {
      setAuthLoading(false)
    }
  }

  function logout() {
    clearToken()
    setToken('')
    setUser(null)
    setAuthError('')
    setAuthMessage('Signed out.')
  }

  const value = useMemo(
    () => ({
      token,
      user,
      authLoading,
      authError,
      authMessage,
      clearAuthFeedback,
      handleLogin,
      handleRegister,
      logout,
    }),
    [token, user, authLoading, authError, authMessage],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
