import { create } from 'zustand'



const initialUsers = [
  { id: 'admin', name: 'Admin', handle: 'admin', avatarUrl: '', isAdmin: true },
]

export const useAppStore = create((set, get) => ({
  theme: (localStorage.getItem('theme') || 'system'),
  setTheme: (theme) => {
    localStorage.setItem('theme', theme)
    set({ theme })
  },

  users: JSON.parse(localStorage.getItem('users') || 'null') || initialUsers,
  currentUserId: localStorage.getItem('currentUserId') || 'admin',
  follows: JSON.parse(localStorage.getItem('follows') || 'null') || {}, // {userId: Set<string>}
  announcements: JSON.parse(localStorage.getItem('announcements') || 'null') || [],
  chats: JSON.parse(localStorage.getItem('chats') || 'null') || {}, // {'userA|userB': [{senderId, text, ts}]}
  menu: JSON.parse(localStorage.getItem('menu') || 'null') || {
    Monday: { breakfast: '', lunch: '', afterlunch: '' },
    Tuesday: { breakfast: '', lunch: '', afterlunch: '' },
    Wednesday: { breakfast: '', lunch: '', afterlunch: '' },
    Thursday: { breakfast: '', lunch: '', afterlunch: '' },
    Friday: { breakfast: '', lunch: '', afterlunch: '' },
  },

  persist: () => {
    const { users, currentUserId, follows, announcements, chats, menu } = get()
    localStorage.setItem('users', JSON.stringify(users))
    if (currentUserId) localStorage.setItem('currentUserId', currentUserId)
    localStorage.setItem('follows', JSON.stringify(follows))
    localStorage.setItem('announcements', JSON.stringify(announcements))
    localStorage.setItem('chats', JSON.stringify(chats))
    localStorage.setItem('menu', JSON.stringify(menu))
  },

  // Auth
  signUp: (name, handle, avatarUrl = '') => {
    const id = handle.toLowerCase()
    const users = [...get().users, { id, name, handle, avatarUrl, isAdmin: false }]
    set({ users, currentUserId: id })
    get().persist()
    return id
  },
  login: (handle) => {
    const user = get().users.find(u => u.handle.toLowerCase() === handle.toLowerCase())
    if (user) {
      set({ currentUserId: user.id })
      get().persist()
      return true
    }
    return false
  },
  logout: () => {
    set({ currentUserId: null })
    localStorage.removeItem('currentUserId')
  },

  updateProfileAvatar: (dataUrl) => {
    const currentUserId = get().currentUserId
    if (!currentUserId) return
    const users = get().users.map(u => u.id === currentUserId ? { ...u, avatarUrl: dataUrl } : u)
    set({ users })
    get().persist()
  },

  // Follow
  toggleFollow: (targetUserId) => {
    const currentUserId = get().currentUserId
    if (!currentUserId || currentUserId === targetUserId) return
    const follows = { ...get().follows }
    const setForUser = new Set(follows[currentUserId] || [])
    if (setForUser.has(targetUserId)) setForUser.delete(targetUserId)
    else setForUser.add(targetUserId)
    follows[currentUserId] = Array.from(setForUser)
    set({ follows })
    get().persist()
  },

  // Announcements (Admin)
  upsertAnnouncement: (ann) => {
    const announcements = [...get().announcements]
    const index = announcements.findIndex(a => a.id === ann.id)
    if (index >= 0) announcements[index] = ann
    else announcements.unshift(ann)
    set({ announcements })
    get().persist()
  },
  deleteAnnouncement: (id) => {
    const announcements = get().announcements.filter(a => a.id !== id)
    set({ announcements })
    get().persist()
  },

  // Chat
  sendMessage: (otherUserId, text) => {
    const me = get().currentUserId
    if (!me || !text.trim()) return
    const key = [me, otherUserId].sort().join('|')
    const chats = { ...get().chats }
    const list = chats[key] ? [...chats[key]] : []
    list.push({ senderId: me, text, ts: Date.now() })
    chats[key] = list
    set({ chats })
    get().persist()
  },

  // Menu
  updateMenu: (day, part, value) => {
    const menu = { ...get().menu, [day]: { ...get().menu[day], [part]: value } }
    set({ menu })
    get().persist()
  },
}))


