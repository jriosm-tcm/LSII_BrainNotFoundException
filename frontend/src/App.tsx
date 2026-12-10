import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './auth/AuthProvider';
import { AppRoutes } from './router/AppRoutes';
import { VideoStateProvider } from './state/VideoStateProvider';
import { LanguageProvider } from './i18n/LanguageProvider';
import { ThemeProvider } from './theme/ThemeProvider';
import './App.css';
import './components/Engagement.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <VideoStateProvider>
          <ThemeProvider>
            <LanguageProvider>
              <AppRoutes />
            </LanguageProvider>
          </ThemeProvider>
        </VideoStateProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
