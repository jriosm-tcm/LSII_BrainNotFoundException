import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import { AppRoutes } from './router/AppRoutes';
import { VideoStateProvider } from './state/VideoStateProvider';
import { ThemeProvider } from './theme/ThemeProvider';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <VideoStateProvider>
          <ThemeProvider><AppRoutes /></ThemeProvider>
        </VideoStateProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
