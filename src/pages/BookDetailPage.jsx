// PLACEHOLDER: replaced by the real page in prompt 8.
import { useParams } from 'react-router-dom'
import PlaceholderContent from '../components/common/PlaceholderContent.jsx'

function BookDetailPage() {
  const { id } = useParams()
  return <PlaceholderContent title="Book" detail={`ID: ${id}`} />
}

export default BookDetailPage
