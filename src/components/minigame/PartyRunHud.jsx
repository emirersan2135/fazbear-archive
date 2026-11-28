// The Party Run status line: level, score, lives, cakes delivered, the pixel
// clock (time left) and whether Freddy is carrying a cake.
import { formatScore } from '../../utils/arcadeGames.js'
import { LEVEL_COUNT, START_LIVES } from '../../hooks/usePartyRun.js'
import GameHeader, { Lives } from './GameHeader.jsx'

/** 83000 ms -> "1:23" */
const formatClock = (ms) => {
  const seconds = Math.ceil(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** @param {{ state: ReturnType<typeof import('../../hooks/usePartyRun.js').createRun> }} props */
function PartyRunHud({ state }) {
  const urgent = state.timeLeft < 15000
  return (
    <GameHeader
      items={[
        { label: 'LEVEL', value: `${state.levelIndex + 1}/${LEVEL_COUNT}` },
        { label: 'SCORE', value: formatScore(state.score) },
        { label: 'LIVES', value: <Lives lives={state.lives} max={START_LIVES} /> },
        { label: 'CAKES', value: `${state.deliveries}/${state.level.goal}` },
        { label: 'TIME', value: <span className={urgent ? 'text-alarm' : ''}>{formatClock(state.timeLeft)}</span> },
        { label: 'HANDS', value: state.carrying ? <span className="text-spotlight">CAKE</span> : 'EMPTY' },
      ]}
    />
  )
}

export default PartyRunHud
