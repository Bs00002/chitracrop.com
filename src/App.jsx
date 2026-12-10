import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MessageCircle, Instagram, Facebook } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EnquiryModal from './components/EnquiryModal';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CropSolutionsPage from './pages/CropSolutionsPage';
import GalleryPage from './pages/GalleryPage';
import TestimonialsPage from './pages/TestimonialsPage';
import ContactPage from './pages/ContactPage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPage';
import { LanguageProvider } from './context/LanguageContext';

import { COMPANY, buildWhatsAppLink } from './data/company';

export default function App() {
  const [enquiryProduct, setEnquiryProduct] = useState(null);

  return (
    <LanguageProvider>
    <BrowserRouter>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage onEnquire={setEnquiryProduct} />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/products" element={<ProductsPage onEnquire={setEnquiryProduct} />} />
            <Route path="/products/:category" element={<ProductsPage onEnquire={setEnquiryProduct} />} />
            <Route path="/catalogue" element={<Navigate to="/products" replace />} />
            <Route path="/product/:slug" element={<ProductDetailPage onEnquire={setEnquiryProduct} />} />
            <Route path="/crop-solutions" element={<CropSolutionsPage onEnquire={setEnquiryProduct} />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Footer />

        <div className="ccs-float-dock" aria-label="Quick Social & Enquiry">
          <a
            href={COMPANY.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="ccs-float-btn ccs-float-ig"
            aria-label="Instagram"
            title="Instagram"
          >
            <Instagram size={20} />
          </a>
          <a
            href={COMPANY.socials.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="ccs-float-btn ccs-float-fb"
            aria-label="Facebook"
            title="Facebook"
          >
            <Facebook size={20} />
          </a>
          <a
            href={buildWhatsAppLink('Hello Chitra Crop Science, I would like to enquire about your agricultural products.')}
            target="_blank"
            rel="noopener noreferrer"
            className="ccs-float-btn ccs-float-wa"
            aria-label="Chat on WhatsApp"
            title="WhatsApp"
          >
            <MessageCircle size={20} />
          </a>
        </div>

        <EnquiryModal product={enquiryProduct} onClose={() => setEnquiryProduct(null)} />
      </div>
    </BrowserRouter>
    </LanguageProvider>
  );
}
