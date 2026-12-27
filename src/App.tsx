import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollManager from './components/ScrollManager';
import { usePageHead } from './lib/usePageHead';
import Home from './pages/Home';
import Services from './pages/Services';
import Service from './pages/Service';
import Technology from './pages/Technology';
import Students from './pages/Students';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

function App() {
  usePageHead();

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-3 z-[60] -translate-y-20 rounded-lg bg-ink px-4 py-3 font-semibold text-white focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<Service />} />
          <Route path="/technology" element={<Technology />} />
          <Route path="/students" element={<Students />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          {/* Addresses from the previous website. */}
          <Route path="/projects" element={<Navigate to="/services" replace />} />
          <Route path="/skills" element={<Navigate to="/technology" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ScrollManager />
    </>
  );
}

export default App;
