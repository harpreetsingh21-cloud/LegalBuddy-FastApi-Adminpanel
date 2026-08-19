import { create } from 'zustand'

const STORAGE_KEY = 'lb_user'

const stored = () => {
  try { 
    const n = localStorage.getItem(STORAGE_KEY)
    if (n) return JSON.parse(n)
    
    // Fallback for old key if it exists from previous attempts
    const old = localStorage.getItem('lexai_u')
    if (old) {
      localStorage.setItem(STORAGE_KEY, old)
      localStorage.removeItem('lexai_u')
      return JSON.parse(old)
    }
    return null 
  } catch { 
    return null 
  }
}

export const useAuthStore = create((set) => ({
  isLoggedIn: false,
  user: null,

  initAuth: () => {
    const u = stored()
    if (u?.access_token) set({ isLoggedIn: true, user: u })
  },

  
  login: (userObj) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userObj))
    set({ isLoggedIn: true, user: userObj })
    return userObj
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY)
    set({ isLoggedIn: false, user: null })
  },
}))