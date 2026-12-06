import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';
import { Home, Category } from './Public';
import Admin from './Admin';

createRoot(document.getElementById('root')).render(
  <BrowserRouter><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/work/:slug" element={<Category />} />
    <Route path="/admin" element={<Admin />} />
  </Routes></BrowserRouter>
);
