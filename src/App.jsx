import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Skills from './components/Skills';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Services from './components/Services';
import Testimonials from './components/Testimonials';
import Certifications from './components/Certifications';
import Education from './components/Education';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ProjectDetail from './components/ProjectDetail';
import NotFound from './components/NotFound';
import BlogList from './components/blog/BlogList';
import BlogPost from './components/blog/BlogPost';
import useSeo from './hooks/useSeo';
import usePageView from './hooks/usePageView';
import { homeMeta } from './seo';

// The admin panel (Firebase Auth, editors, uploads) is loaded only on /admin,
// keeping it out of the public site's JavaScript bundle.
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const ProtectedRoute = lazy(() => import('./admin/ProtectedRoute'));

function Portfolio() {
  useSeo(homeMeta());
  usePageView('home', 'home');
  return (
    <div className="relative">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] btn-primary">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Skills />
        <About />
        <Experience />
        <Projects />
        <Services />
        <Testimonials />
        <Certifications />
        <Education />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

const adminFallback = <div className="min-h-screen flex items-center justify-center text-text-dim font-mono text-sm">Loading…</div>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Portfolio />} />
      <Route path="/projects/:slug" element={<ProjectDetail />} />
      <Route path="/blog" element={<BlogList />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route
        path="/admin/login"
        element={
          <Suspense fallback={adminFallback}>
            <AdminLogin />
          </Suspense>
        }
      />
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={adminFallback}>
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          </Suspense>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
