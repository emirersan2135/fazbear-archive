// * (404): any URL that matches no route. Reuses SignalLost with a code and two buttons.
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import SignalLost from '../components/common/SignalLost.jsx'

const ACTIONS = [
  { to: '/', label: 'Back to the show stage' },
  { to: '/animatronics', label: 'Open the animatronics' },
]

function NotFoundPage() {
  useDocumentTitle('Signal lost')
  return <SignalLost large code="ERR 404" title="Signal lost" message="This camera does not exist." actions={ACTIONS} />
}

export default NotFoundPage
