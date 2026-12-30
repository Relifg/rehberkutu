import { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import ActivityDetailPage from './pages/ActivityDetailPage';
import PanoPage from './pages/PanoPage';
import BagPage from './pages/BagPage';
import AuthPage from './pages/AuthPage';

export default function App() {
  const [toast, setToast] = useState(null);

  const handleNotify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col bg-cream-100 text-navy-800">
          <Navbar onNotify={handleNotify} />

          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage onNotify={handleNotify} />} />
              <Route
                path="/etkinlik/:id"
                element={<ActivityDetailPage onNotify={handleNotify} />}
              />
              <Route path="/pano" element={<PanoPage onNotify={handleNotify} />} />
              <Route path="/cantam" element={<BagPage onNotify={handleNotify} />} />
              <Route path="/giris" element={<AuthPage onNotify={handleNotify} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
          <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
