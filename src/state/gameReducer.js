import { TOTAL_CHARACTERS } from '../game/engine.js'

// Predictable, centralized app state. The canvas engine pushes real-time
// gameplay events in via ENGINE_EVENT; the UI reads `lastAction` + `tick`
// to light up the live-abilities panel.
export const initialState = {
  tab: 'play', // 'play' | 'learn'
  character: 0,
  tick: 0, // bumped on every recorded action — drives panel reactions
  lastAction: { type: 'idle', value: '—', source: 'system' },
  stats: {
    moves: 0,
    runs: 0,
    collisions: 0,
    morphs: 0,
    turns: 0,
  },
}

const STAT_KEY = {
  move: 'moves',
  run: 'runs',
  collide: 'collisions',
  morph: 'morphs',
  turn: 'turns',
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_TAB':
      if (action.tab === state.tab) return state
      return { ...state, tab: action.tab }

    case 'SET_CHARACTER': {
      const character =
        ((action.index % TOTAL_CHARACTERS) + TOTAL_CHARACTERS) % TOTAL_CHARACTERS
      return {
        ...state,
        character,
        tick: state.tick + 1,
        lastAction: { type: 'morph', value: `#${character}`, source: action.source || 'ui' },
        stats: { ...state.stats, morphs: state.stats.morphs + 1 },
      }
    }

    case 'ENGINE_EVENT': {
      const { type, value, source } = action.event
      const statKey = STAT_KEY[type]
      const stats = statKey
        ? { ...state.stats, [statKey]: state.stats[statKey] + 1 }
        : state.stats
      return {
        ...state,
        tick: state.tick + 1,
        lastAction: { type, value, source },
        stats,
      }
    }

    default:
      return state
  }
}
