import { useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MessageCircle, Instagram, Facebook } from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import EnquiryModal from './components/EnquiryModal';
import BrochureModal from './components/BrochureModal';
import HomePage from './pages/HomePage';
import { COMPANY, buildWhatsAppLink } from './data/company';
import { LanguageProvider } from './context/LanguageContext';
import { SiteDataProvider } from './context/SiteDataContext';

const AboutPage = lazy(() => import('./pages/AboutPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CropSolutionsPage = lazy(() => import('./pages/CropSolutionsPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const TestimonialsPage = lazy(() => import('./pages/TestimonialsPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const ResourcesPage = lazy(() => import('./pages/ResourcesPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const ChitraAIChat = lazy(() => import('./components/ChitraAIChat'));
const PrivacyPolicyPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.TermsPage })));

function AppShell({ enquiryProduct, setEnquiryProduct, brochureOpen, setBrochureOpen }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isAdmin && <Navbar onOpenBrochure={() => setBrochureOpen(true)} />}
      <div style={{ flex: 1 }}>
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <Routes>
            <Route path="/" element={<HomePage onEnquire={setEnquiryProduct} onOpenBrochure={() => setBrochureOpen(true)} />} />
            <Route path="/about" element={<AboutPage onOpenBrochure={() => setBrochureOpen(true)} />} />
            <Route path="/products" element={<ProductsPage onEnquire={setEnquiryProduct} onOpenBrochure={() => setBrochureOpen(true)} />} />
            <Route path="/products/:category" element={<ProductsPage onEnquire={setEnquiryProduct} onOpenBrochure={() => setBrochureOpen(true)} />} />
            <Route path="/catalogue" element={<Navigate to="/products" replace />} />
            <Route path="/product/:slug" element={<ProductDetailPage onEnquire={setEnquiryProduct} />} />
            <Route path="/crop-solutions" element={<CropSolutionsPage onEnquire={setEnquiryProduct} />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/resources/:slug" element={<ResourcesPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
      {!isAdmin && <Footer onOpenBrochure={() => setBrochureOpen(true)} />}

      {!isAdmin && (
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
      )}

      {!isAdmin && <EnquiryModal product={enquiryProduct} onClose={() => setEnquiryProduct(null)} />}
      {!isAdmin && <BrochureModal open={brochureOpen} onClose={() => setBrochureOpen(false)} />}
      {!isAdmin && (
        <Suspense fallback={null}>
          <ChitraAIChat onEnquireProduct={setEnquiryProduct} />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  const [enquiryProduct, setEnquiryProduct] = useState(null);
  const [brochureOpen, setBrochureOpen] = useState(false);

  return (
    <LanguageProvider>
      <SiteDataProvider>
        <BrowserRouter>
          <AppShell
            enquiryProduct={enquiryProduct}
            setEnquiryProduct={setEnquiryProduct}
            brochureOpen={brochureOpen}
            setBrochureOpen={setBrochureOpen}
          />
        </BrowserRouter>
      </SiteDataProvider>
    </LanguageProvider>
  );
}
