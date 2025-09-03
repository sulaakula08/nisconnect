import { useAppStore } from '../../store/useAppStore'
import './Menu.css'

const days = ['Monday','Tuesday','Wednesday','Thursday','Friday']
const parts = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'afterlunch', label: 'After-lunch' },
]

export default function Menu() {
  const menu = useAppStore(s => s.menu)
  const updateMenu = useAppStore(s => s.updateMenu)
  const users = useAppStore(s => s.users)
  const currentUserId = useAppStore(s => s.currentUserId)
  const me = users.find(u => u.id === currentUserId)

  return (
    <main className="container">
      <h2>Weekly Menu</h2>
      <div className="menu-grid">
        {days.map(day => (
          <section key={day} className="menu-day">
            <h3>{day}</h3>
            {parts.map(p => (
              <label key={p.key} className="menu-item">
                <span>{p.label}</span>
                <input
                  value={menu[day][p.key]}
                  onChange={e => updateMenu(day, p.key, e.target.value)}
                  placeholder={`${p.label} items...`}
                  disabled={!me?.isAdmin}
                />
              </label>
            ))}
          </section>
        ))}
      </div>
    </main>
  )
}


