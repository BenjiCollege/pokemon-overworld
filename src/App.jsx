import { useReducer } from 'react'
import { gameReducer, initialState } from './state/gameReducer.js'
import { useReducedMotion } from './hooks/useReducedMotion.js'
import Backdrop from './components/Backdrop.jsx'
import CursorGlow from './components/CursorGlow.jsx'
import TopBar from './components/TopBar.jsx'
import Tabs from './components/Tabs.jsx'
import PlayView from './components/PlayView.jsx'
import LearnMore from './components/LearnMore.jsx'

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState)
  const reducedMotion = useReducedMotion()

  const setTab = (tab) => dispatch({ type: 'SET_TAB', tab })

  return (
    <>
      <Backdrop reducedMotion={reducedMotion} />
      <CursorGlow reducedMotion={reducedMotion} />

      <div className="app">
        <TopBar reducedMotion={reducedMotion} />

        <main className="main">
          <Tabs active={state.tab} onChange={setTab} reducedMotion={reducedMotion} />

          {state.tab === 'play' ? (
            <section id="panel-play" role="tabpanel" aria-labelledby="tab-play">
              <PlayView state={state} dispatch={dispatch} reducedMotion={reducedMotion} />
            </section>
          ) : (
            <section id="panel-learn" role="tabpanel" aria-labelledby="tab-learn">
              <LearnMore reducedMotion={reducedMotion} />
            </section>
          )}
        </main>
      </div>
    </>
  )
}
