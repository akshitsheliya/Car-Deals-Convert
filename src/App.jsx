import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import CompareTray from './components/CompareTray';
import { CityModal, LeadModal, Toast } from './components/Modals';
import ImageViewerModal from './components/ImageViewerModal';

import HomePage from './pages/HomePage';
import NewCarsPage from './pages/NewCarsPage';
import NewLaunchesPage from './pages/NewLaunchesPage';
import UpcomingPage from './pages/UpcomingPage';
import OffersPage from './pages/OffersPage';
import ComparePage from './pages/ComparePage';
import EmiPage from './pages/EmiPage';
import DealersPage from './pages/DealersPage';
import DealerDetailPage from './pages/DealerDetailPage';
import BrandsPage from './pages/BrandsPage';
import BrandDetailPage from './pages/BrandDetailPage';
import ModelDetailPage from './pages/ModelDetailPage';
import VariantDetailPage from './pages/VariantDetailPage';
import SavedCarsPage from './pages/SavedCarsPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/new-cars" element={<NewCarsPage />} />
              <Route path="/new-launches" element={<NewLaunchesPage />} />
              <Route path="/upcoming" element={<UpcomingPage />} />
              <Route path="/offers" element={<OffersPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/emi" element={<EmiPage />} />
              <Route path="/dealers" element={<DealersPage />} />
              <Route path="/dealer" element={<DealerDetailPage />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/brand/:slug" element={<BrandDetailPage />} />
              <Route path="/model/:id" element={<ModelDetailPage />} />
              <Route path="/variant/:id" element={<VariantDetailPage />} />
              <Route path="/saved" element={<SavedCarsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
          <CompareTray />
          <CityModal />
          <LeadModal />
          <ImageViewerModal />
          <Toast />
        </div>
      </AppProvider>
    </BrowserRouter>
  );
}
