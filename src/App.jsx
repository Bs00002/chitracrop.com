import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EnquiryModal from './components/EnquiryModal';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CropSolutionsPage from './pages/CropSolutionsPage';
import ResourcesPage from './pages/ResourcesPage';
import GalleryPage from './pages/GalleryPage';
import TestimonialsPage from './pages/TestimonialsPage';
import ContactPage from './pages/ContactPage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPage';
import { buildWhatsAppLink } from './data/company';

export default function App() {
  const [enquiryProduct, setEnquiryProduct] = useState(null);

  return (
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
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/resources/:slug" element={<ResourcesPage />} />
            <Route path="/blog" element={<ResourcesPage />} />
            <Route path="/blog/:slug" element={<ResourcesPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Footer />

        <a
          href={buildWhatsAppLink('Hello Chitra Crop Science, I would like to enquire about your agricultural products.')}
          target="_blank"
          rel="noopener noreferrer"
          className="ccs-wa-float"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle size={20} />
          <span>WhatsApp</span>
        </a>

        <EnquiryModal product={enquiryProduct} onClose={() => setEnquiryProduct(null)} />
      </div>
    </BrowserRouter>
  );
}
