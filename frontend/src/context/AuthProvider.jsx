import { useState } from 'react'
import { AuthContext } from './AuthContext.js'
import * as auth from '../services/demoAuth.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(auth.readSession)

  async function signIn(email, password) {
    const account = await auth.login(email, password)
    setUser(account)
    return account
  }

  async function signUp(values) {
    const account = await auth.register(values)
    setUser(account)
    return account
  }

  function updateProfile(values) {
    const next = auth.editProfile(values)
    setUser(next)
    return next
  }

  function signOut() {
    auth.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signUp, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}
