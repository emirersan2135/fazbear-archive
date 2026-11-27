// PLACEHOLDER: replaced by the real page in prompt 6.
import { useParams } from 'react-router-dom'
import PlaceholderContent from '../components/common/PlaceholderContent.jsx'

function CharacterDetailPage() {
  const { id } = useParams()
  return <PlaceholderContent title="Animatronic" detail={`ID: ${id}`} />
}

export default CharacterDetailPage
