import { Link } from 'react-router-dom';
import { useVideoState } from '../state/VideoStateContext';
import { catalogPath } from '../utils/catalogPath';

export function Brand({ resetSearch = true }: { resetSearch?: boolean }) {
  const { query, setQuery, setSelectedVideo } = useVideoState();
  return (
    <Link
      to={resetSearch ? '/' : catalogPath(query)}
      className="brand"
      aria-label="ProTube home"
      onClick={() => {
        setSelectedVideo(null);
        if (resetSearch) setQuery('');
      }}
    >
      <span className="brand-symbol" aria-hidden="true">▶</span>
      <span>
        Pro<span className="brand-accent">Tube</span>
      </span>
    </Link>
  );
}
