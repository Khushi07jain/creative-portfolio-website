import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LazyMotion } from 'framer-motion';
import './index.css';

const loadFeatures = () =>
  import('framer-motion').then((module) => module.domAnimation);

// Lazy load public pages
const Home = lazy(() =>
  import('./Public').then((module) => ({
    default: module.Home,
  }))
);

const Category = lazy(() =>
  import('./Public').then((module) => ({
    default: module.Category,
  }))
);

// Admin loads only when required
const Admin = lazy(() => import('./Admin'));

function App() {
  return (
    <BrowserRouter>
      <LazyMotion features={loadFeatures}>
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#f7f3ed] text-[#542b35]">
              <p className="text-sm tracking-widest uppercase">
                Loading...
              </p>
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work/:slug" element={<Category />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </Suspense>
      </LazyMotion>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);