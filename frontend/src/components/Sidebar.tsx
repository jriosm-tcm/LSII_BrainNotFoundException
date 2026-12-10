import { NavLink } from 'react-router-dom';
import { useVideoState } from '../state/VideoStateContext';

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-item active' : 'nav-item');

export function Sidebar() {
  const { setQuery, setSelectedVideo } = useVideoState();
  return (
    <nav className="sidebar" aria-label="Main navigation">
      <p className="sidebar-label">DISCOVER</p>
      <NavLink
        className={navClass}
        to="/"
        end
        onClick={() => {
          setQuery('');
          setSelectedVideo(null);
        }}
      >
        <span className="nav-icon" aria-hidden="true">⌂</span> <span className="nav-label">Home</span>
      </NavLink>
      <div className="sidebar-divider" />
      <p className="sidebar-label">YOUR SPACE</p>
      <NavLink className={navClass} to="/profile">
        <span className="nav-icon" aria-hidden="true">◉</span> <span className="nav-label">My profile</span>
      </NavLink>
      <NavLink className={navClass} to="/upload">
        <span className="nav-icon" aria-hidden="true">＋</span> <span className="nav-label">Upload video</span>
      </NavLink>
      <NavLink className={navClass} to="/my-videos">
        <span className="nav-icon" aria-hidden="true">▣</span> <span className="nav-label">My videos</span>
      </NavLink>
      <NavLink className={navClass} to="/library?list=liked">
        <span className="nav-icon" aria-hidden="true">♥</span> <span className="nav-label">My video lists</span>
      </NavLink>
      <NavLink className={navClass} to="/studio">
        <span className="nav-icon" aria-hidden="true">▥</span> <span className="nav-label">ProTube Studio</span>
      </NavLink>
      <div className="sidebar-footer">ProTube · Video platform</div>
    </nav>
  );
}
