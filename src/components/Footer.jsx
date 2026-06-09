const PORTFOLIO = 'https://gerardocolegio.dev'
const GITHUB = 'https://github.com/BenjiCollege'

export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer__credit">
        Designed &amp; built by <strong>Gerardo Colegio</strong> ·{' '}
        <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer">gerardocolegio.dev</a>
      </p>
      <nav className="footer__links" aria-label="Footer links">
        <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer">Portfolio</a>
        <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a>
        <span aria-hidden="true">·</span>
        <span>Original game © Loic Sharma</span>
      </nav>
    </footer>
  )
}
