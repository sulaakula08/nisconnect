import { useEffect, useState } from 'react'
import { useAppStore } from '../store/useAppStore'
import './ThemeToggle.css'

export default function ThemeToggle() {
  const theme = useAppStore(s => s.theme)
  const setTheme = useAppStore(s => s.setTheme)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onDoc = () => setOpen(false)
    if (open) document.addEventListener('click', onDoc)
    return () => document.removeEventListener('click', onDoc)
  }, [open])

  const label = theme === 'system' ? 'System' : theme === 'dark' ? 'Dark' : 'Light'

  return (
    <div className="theme-toggle" onClick={(e) => e.stopPropagation()}>
      <button className="switch" onClick={() => setOpen(v => !v)} aria-label="Theme">
        <span className="thumb" data-mode={theme} />
        <span className="label">{label}</span>
      </button>
      {open && (
        <div className="theme-menu">
          <button className={theme==='light'?'active':''} onClick={() => { setTheme('light'); setOpen(false) }}>Light</button>
          <button className={theme==='dark'?'active':''} onClick={() => { setTheme('dark'); setOpen(false) }}>Dark</button>
          <button className={theme==='system'?'active':''} onClick={() => { setTheme('system'); setOpen(false) }}>System</button>
        </div>
      )}
    </div>
  )
}


