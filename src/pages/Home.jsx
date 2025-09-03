import { useAppStore } from '../store/useAppStore'
import './Home.css'

function Card({ ann }) {
  return (
    <article className="card">
      <div className="card-header">
        <h3>{ann.title}</h3>
        <div className="meta">
          {ann.label && <span className="badge" style={{ background: ann.accent || 'var(--accent)' }}>{ann.label}</span>}
          <time>{new Date(ann.createdAt).toLocaleString()}</time>
        </div>
      </div>
      {ann.imageUrl && (
        <div className="card-media">
          <img src={ann.imageUrl} alt={ann.title} />
        </div>
      )}
      <p className="card-body">{ann.body}</p>
    </article>
  )
}

export default function Home() {
  const announcements = useAppStore(s => s.announcements)

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <h1>School life, beautifully organized.</h1>
          <p>Admin-curated announcements, social connections, and weekly menus — all in one modern space.</p>
          <div className="hero-actions">
            <a className="btn primary" href="/auth">Get started</a>
            <a className="btn" href="#news">See what’s new</a>
          </div>
          <div className="hero-glow" />
        </div>
      </section>
      <main id="news" className="container">
        <div className="feed">
          {announcements.map(a => <Card key={a.id} ann={a} />)}
        </div>
      </main>
    </>
  )
}


