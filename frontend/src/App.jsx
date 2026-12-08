import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './App.css';

// Lazy load AgentPanel — only downloaded when /agent route is visited
const AgentPanel = lazy(() => import('./pages/AgentPanel'));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app">
          <NavBar />
          <Routes>
            <Route path="/" element={<LoginPage />} />
            
            <Route 
              path="/book" 
              element={
                <ProtectedRoute>
                  <BookParcelPage />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/my-parcels" 
              element={
                <ProtectedRoute>
                  <MyParcelsPage />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/agent" 
              element={
                <ProtectedRoute requireAgent={true}>
                  <Suspense fallback={
                    <div className="loading-fallback">
                      <div className="spinner"></div>
                      <p>Loading agent tools...</p>
                    </div>
                  }>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
