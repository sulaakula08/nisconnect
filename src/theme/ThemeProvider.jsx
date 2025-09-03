import { createContext, useContext, useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'

const ThemeContext = createContext({})

export const ThemeProvider = ({ children }) => {
  const theme = useAppStore(s => s.theme)

  useEffect(() => {
    const root = document.documentElement
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    const effective = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme
    root.dataset.theme = effective
  }, [theme])

  return (
    <ThemeContext.Provider value={{}}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)


