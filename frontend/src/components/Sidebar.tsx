import { NavLink } from 'react-router-dom';
import { useVideoState } from '../state/VideoStateContext';

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-item active' : 'nav-item');

export function Sidebar() {
  const { setQuery, setSelectedVideo } = useVideoState();
  return (
    <aside className="sidebar" aria-label="Navigation">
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
        ⌂ <span>Home</span>
      </NavLink>
      <div className="sidebar-divider" />
      <p className="sidebar-label">YOUR SPACE</p>
      <NavLink className={navClass} to="/profile">
        ◉ <span>My profile</span>
      </NavLink>
      <NavLink className={navClass} to="/upload">
        ＋ <span>Upload video</span>
      </NavLink>
      <NavLink className={navClass} to="/my-videos">
        ▣ <span>My videos</span>
      </NavLink>
      <NavLink className={navClass} to="/library?list=liked">
        ♥ <span>My video lists</span>
      </NavLink>
      <NavLink className={navClass} to="/studio">
        ▥ <span>ProTube Studio</span>
      </NavLink>
      <div className="sidebar-footer">ProTube · Video platform</div>
    </aside>
  );
}
