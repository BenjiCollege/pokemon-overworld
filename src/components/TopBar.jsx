import { useMagnetic } from '../hooks/useMagnetic.js'
import { IconGitHub, IconExternal } from './icons.jsx'

const PORTFOLIO = 'https://gerardocolegio.dev'
const GITHUB = 'https://github.com/BenjiCollege'

export default function TopBar({ reducedMotion }) {
  const ghRef = useMagnetic(0.35, !reducedMotion)
  const pfRef = useMagnetic(0.35, !reducedMotion)

  return (
    <header className="topbar">
      <a className="wordmark" href={PORTFOLIO} target="_blank" rel="noopener noreferrer" aria-label="Gerardo Colegio — portfolio home">
        <span className="wordmark__mark" aria-hidden="true" />
        <span className="wordmark__name">
          Gerardo Colegio<br />
          <span>Overworld engine</span>
        </span>
      </a>

      <nav className="topbar__links" aria-label="Project links">
        <a
          ref={pfRef}
          className="iconlink iconlink--ghost"
          data-magnetic
          href={PORTFOLIO}
          target="_blank"
          rel="noopener noreferrer"
        >
          Portfolio <IconExternal aria-hidden="true" />
        </a>
        <a
          ref={ghRef}
          className="iconlink"
          data-magnetic
          href={GITHUB}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View source on GitHub"
        >
          <IconGitHub aria-hidden="true" /> GitHub
        </a>
      </nav>
    </header>
  )
}
