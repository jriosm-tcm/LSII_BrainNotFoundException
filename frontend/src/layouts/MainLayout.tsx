import { useRef } from 'react';
import { Outlet } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { Sidebar } from '../components/Sidebar';

export function MainLayout() {
  const content = useRef<HTMLElement>(null);

  return (
    <div className="App">
      <a className="skip-link" href="#main-content" onClick={event => {
        event.preventDefault();
        content.current?.focus();
      }}>Skip to main content</a>
      <AppHeader />
      <div className="app-layout">
        <Sidebar />
        <main className="content-area" id="main-content" ref={content} tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
