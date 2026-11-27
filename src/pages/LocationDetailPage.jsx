// PLACEHOLDER: replaced by the real page in prompt 7.
import { useParams } from 'react-router-dom'
import PlaceholderContent from '../components/common/PlaceholderContent.jsx'

function LocationDetailPage() {
  const { id } = useParams()
  return <PlaceholderContent title="Location" detail={`ID: ${id}`} />
}

export default LocationDetailPage
