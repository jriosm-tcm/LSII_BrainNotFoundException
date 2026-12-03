import { Outlet } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { Sidebar } from '../components/Sidebar';

export function MainLayout() {
  return (
    <main className="App">
      <AppHeader />
      <div className="app-layout">
        <Sidebar />
        <div className="content-area">
          <Outlet />
        </div>
      </div>
    </main>
  );
}
