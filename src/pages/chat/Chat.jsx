import { useEffect, useMemo, useRef, useState } from 'react'
import { useAppStore } from '../../store/useAppStore'
import './Chat.css'

export default function Chat() {
  const users = useAppStore(s => s.users)
  const currentUserId = useAppStore(s => s.currentUserId)
  const chats = useAppStore(s => s.chats)
  const sendMessage = useAppStore(s => s.sendMessage)

  const [peerId, setPeerId] = useState('')
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [q, setQ] = useState('')
  const messagesRef = useRef(null)

  const me = users.find(u => u.id === currentUserId)
  const peers = users.filter(u => u.id !== currentUserId)
  const filteredPeers = peers.filter(u => `${u.name} ${u.handle}`.toLowerCase().includes(q.toLowerCase()))
  const selectedPeer = users.find(u => u.id === peerId)

  const thread = useMemo(() => {
    if (!peerId || !currentUserId) return []
    const key = [peerId, currentUserId].sort().join('|')
    return chats[key] || []
  }, [peerId, currentUserId, chats])

  useEffect(() => {
    if (!messagesRef.current) return
    messagesRef.current.scrollTo({ top: messagesRef.current.scrollHeight, behavior: 'smooth' })
  }, [thread.length])

  if (!me) return <main className="container"><p>Please sign in to chat.</p></main>

  const onSend = (e) => {
    e.preventDefault()
    if (!peerId) return
    sendMessage(peerId, text)
    setText('')
  }

  const onType = (e) => {
    setText(e.target.value)
    setTyping(true)
    clearTimeout(onType._t)
    onType._t = setTimeout(() => setTyping(false), 900)
  }

  return (
    <main className="container chat">
      <aside className="peers">
        <div className="peers-head">
          <h3>Chats</h3>
          <input placeholder="Search" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div className="peer-list">
          {filteredPeers.map(u => {
            const key = [u.id, currentUserId].sort().join('|')
            const msgs = chats[key] || []
            const last = msgs[msgs.length - 1]
            return (
              <button key={u.id} className={peerId===u.id? 'peer active':'peer'} onClick={() => setPeerId(u.id)}>
                {u.avatarUrl ? <img src={u.avatarUrl} alt={u.name} /> : <div className="avatar" />}
                <div className="meta">
                  <b>{u.name}</b>
                  <span>{last ? `${last.senderId===currentUserId?'You: ':''}${last.text}` : `@${u.handle}`}</span>
                </div>
                <span className="online" />
              </button>
            )
          })}
        </div>
      </aside>
      <section className="thread">
        {selectedPeer ? (
          <div className="thread-head">
            {selectedPeer.avatarUrl ? <img src={selectedPeer.avatarUrl} alt={selectedPeer.name} /> : <div className="avatar" />}
            <div className="meta">
              <b>{selectedPeer.name}</b>
              <span>@{selectedPeer.handle} • Online</span>
            </div>
          </div>
        ) : (
          <div className="thread-empty">Select a conversation</div>
        )}
        <div ref={messagesRef} className="messages">
          {thread.map((m, idx) => {
            const prev = thread[idx-1]
            const isMe = m.senderId === currentUserId
            const grouped = prev && prev.senderId === m.senderId
            return (
              <div key={idx} className={(isMe ? 'msg me' : 'msg') + (grouped ? ' continued' : '')}>
                {!isMe && !grouped && (selectedPeer?.avatarUrl ? <img className="msg-avatar" src={selectedPeer.avatarUrl} alt="" /> : <div className="msg-avatar avatar" />)}
                <div className="bubble">{m.text}</div>
                <time>{new Date(m.ts).toLocaleTimeString()}</time>
              </div>
            )
          })}
          {typing && peerId && (
            <div className="msg">
              <div className="bubble typing"><span /><span /><span /></div>
            </div>
          )}
        </div>
        <form className="composer" onSubmit={onSend}>
          <input value={text} onChange={onType} placeholder="Type a message" />
          <button className="btn primary" type="submit">Send</button>
        </form>
      </section>
    </main>
  )
}


