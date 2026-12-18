import { createContext, useContext, useState, useEffect } from 'react'

const UserContext = createContext(null)

export function UserProvider({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('clinicUser')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  const login = (role) => {
    let userData
    if (role === 'doctor') {
      userData = {
        id: 1,
        name: 'Dr. Rajesh Kumar',
        role: 'doctor',
        specialization: 'Cardiologist'
      }
    } else if (role === 'admin') {
      userData = {
        id: 1,
        name: 'Admin User',
        role: 'admin'
      }
    }
    setUser(userData)
    localStorage.setItem('clinicUser', JSON.stringify(userData))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('clinicUser')
  }

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (!context) {
    throw new Error('useUser must be used within a UserProvider')
  }
  return context
}
