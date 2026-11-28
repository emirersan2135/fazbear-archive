// /minigame: the Fazbear Arcade. An 8-bit room with one cabinet per game;
// clicking a cabinet drops a coin and opens the game full screen.
// ?game=partyrun | doors | whack | custom opens that game directly.
// The jukebox opens in a Modal; its music stops when the modal closes, a game
// starts or the page is left (useChiptune).
// The Main Cast (API) is loaded once here and passed to the room and the games.
import { useEffect, useMemo, useRef, useState } from 'react'
import { getAllCharacters } from '../services/api.js'
import { pickMainCast } from '../utils/mainCast.js'
import { findPlayableGame } from '../utils/arcadeGames.js'
import { useFetch } from '../hooks/useFetch.js'
import { useUrlParam } from '../hooks/useUrlState.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useBestScores } from '../hooks/useBestScores.js'
import { useSoundEffects } from '../hooks/useSoundEffects.js'
import { useChiptune } from '../hooks/useChiptune.js'
import PageHeader from '../components/common/PageHeader.jsx'
import AsyncContent from '../components/common/AsyncContent.jsx'
import Modal from '../components/common/Modal.jsx'
import ArcadeRoom from '../components/minigame/ArcadeRoom.jsx'
import GameScreen from '../components/minigame/GameScreen.jsx'
import PartyRun from '../components/minigame/PartyRun.jsx'
import DoorDuty from '../components/minigame/DoorDuty.jsx'
import WhackABot from '../components/minigame/WhackABot.jsx'
import CustomNight from '../components/minigame/CustomNight.jsx'
import JukeboxPanel from '../components/minigame/JukeboxPanel.jsx'
import PrizeCounterPanel from '../components/minigame/PrizeCounterPanel.jsx'
import { useAchievements } from '../context/AchievementsContext.jsx'

const COIN_DROP_MS = 600
const GAME_COMPONENTS = { partyrun: PartyRun, doors: DoorDuty, whack: WhackABot, custom: CustomNight }

/** Shown while the Main Cast loads: a dark room with a blinking line. */
function ArcadeLoading() {
  return (
    <div className="grid aspect-video w-full place-items-center rounded border-2 border-stage-700 bg-black">
      <p className="font-pixel text-xs text-monitor motion-safe:animate-blink">BOOTING UP THE ARCADE…</p>
    </div>
  )
}

function MinigamePage() {
  useDocumentTitle('Minigame')

  const { data, loading, error, retry } = useFetch((signal) => getAllCharacters({ signal }), [])
  const cast = useMemo(() => pickMainCast(data ?? []), [data])
  const castByName = useMemo(() => new Map(cast.map((character) => [character.name, character])), [cast])

  const { scores, submit } = useBestScores()
  const playSound = useSoundEffects()
  const [gameParam, setGameParam] = useUrlParam('game')
  const activeGame = findPlayableGame(gameParam)
  const [insertingId, setInsertingId] = useState(null)
  const [jukeboxOpen, setJukeboxOpen] = useState(false)
  const [prizesOpen, setPrizesOpen] = useState(false)
  const { prizes } = useAchievements()
  const jukebox = useChiptune()

  function closeJukebox() {
    jukebox.stop()
    setJukeboxOpen(false)
  }

  // The coin-drop timer is cleared if the page closes in the middle of it.
  const coinTimer = useRef(null)
  useEffect(() => () => clearTimeout(coinTimer.current), [])

  // A coin falls into the slot (~0.6 s, with a coin sound), then the game opens.
  function insertCoin(game) {
    if (!game.available || insertingId) return
    jukebox.stop() // a game starts: the jukebox goes quiet
    setInsertingId(game.id)
    playSound('coin')
    coinTimer.current = setTimeout(() => {
      setInsertingId(null)
      setGameParam(game.id)
    }, COIN_DROP_MS)
  }

  const exitGame = () => setGameParam('')
  const Game = activeGame ? GAME_COMPONENTS[activeGame.id] : null

  return (
    <>
      <PageHeader title="Fazbear Arcade" description="Insert a coin: 8-bit games with the Main Cast. Every cabinet opens full screen." />

      <AsyncContent loading={loading} error={error} onRetry={retry} loadingFallback={<ArcadeLoading />}>
        <ArcadeRoom
          castByName={castByName}
          bestScores={scores}
          insertingId={insertingId}
          onPlay={insertCoin}
          jukeboxPlaying={jukebox.playing !== null}
          onOpenJukebox={() => setJukeboxOpen(true)}
          prizes={prizes}
          onOpenPrizes={() => setPrizesOpen(true)}
        />
      </AsyncContent>

      <Modal open={jukeboxOpen} onClose={closeJukebox} title="Jukebox" size="md">
        <JukeboxPanel playing={jukebox.playing} soundOn={jukebox.soundOn} onPlay={jukebox.play} onStop={jukebox.stop} />
      </Modal>

      <Modal open={prizesOpen} onClose={() => setPrizesOpen(false)} title="Prize counter" size="lg">
        <PrizeCounterPanel prizes={prizes} castByName={castByName} />
      </Modal>

      {/* The game opens once the Main Cast is loaded (also for a direct ?game= link) */}
      {Game && cast.length >= 4 && (
        <GameScreen title={activeGame.title} onExit={exitGame}>
          <Game cast={cast} best={scores[activeGame.id]} onFinish={(score) => submit(activeGame.id, score)} onExit={exitGame} />
        </GameScreen>
      )}
    </>
  )
}

export default MinigamePage
