import { Link } from 'react-router-dom'

const features = [
  {
    title: 'Products',
    body: 'Browse inventory, tune availability, and keep pricing aligned with live stock signals.',
    icon: '◇',
    accent: 'card-accent--violet',
  },
  {
    title: 'Users',
    body: 'See who operates the system, roles in context, and account health at a glance.',
    icon: '◎',
    accent: 'card-accent--cyan',
  },
  {
    title: 'Roles',
    body: 'Inspect role claims and authorization boundaries without leaving the dashboard.',
    icon: '⬡',
    accent: 'card-accent--amber',
  },
  {
    title: 'Statistics',
    body: 'Executive-ready metrics: catalog mix, user activity, and operational change volume.',
    icon: '◆',
    accent: 'card-accent--rose',
  },
]

export default function Home() {
  return (
    <div className="page page--home">
      <section className="hero">
        <div className="hero__grid" aria-hidden />
        <div className="hero__content">
          <p className="eyebrow">Product Management System</p>
          <h1 className="hero__title">
            Orchestrate products, people,
            <span className="hero__gradient"> and permissions</span>
            <br />
            in one fluid workspace.
          </h1>
          <p className="hero__lead">
            A focused admin experience for your ASP.NET Core backend: crisp visuals, resilient data
            handling, and routes that mirror how teams actually work.
          </p>
          <div className="hero__cta">
            <Link to="/login" className="btn btn--primary btn--lg">
              Login
            </Link>
            <Link to="/products" className="btn btn--ghost btn--lg">
              View Products
            </Link>
          </div>
          <ul className="hero__tags" aria-label="Highlights">
            <li>JWT-ready Axios client</li>
            <li>Responsive shell</li>
            <li>API envelope tolerant</li>
          </ul>
        </div>
        <div className="hero__panel" aria-hidden>
          <div className="hero__orb hero__orb--a" />
          <div className="hero__orb hero__orb--b" />
          <div className="hero__glass">
            <div className="hero__stat">
              <span className="hero__stat-label">Live pulse</span>
              <span className="hero__stat-value">Operational</span>
            </div>
            <div className="hero__mini">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>Everything your operators need</h2>
          <p>Four pillars, one cohesive surface — tuned for clarity on laptop and mobile.</p>
        </div>
        <div className="feature-grid">
          {features.map((f) => (
            <article key={f.title} className={`feature-card ${f.accent}`}>
              <div className="feature-card__icon" aria-hidden>
                {f.icon}
              </div>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
