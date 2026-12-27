import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollManager from './components/ScrollManager';
import MatterCanvas from './matter/MatterCanvas';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Services from './pages/Services';
import Skills from './pages/Skills';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <a
        href="#main"
        className="fixed left-4 top-3 z-[60] -translate-y-20 rounded-lg bg-ink px-4 py-3 font-semibold text-white focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      <MatterCanvas />
      <main id="main" tabIndex={-1} className="outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/services" element={<Services />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ScrollManager />
    </BrowserRouter>
  );
}

export default App;
