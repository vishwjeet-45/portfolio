import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Skills from './components/Skills';
import SkillFlow from './components/SkillFlow';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Services from './components/Services';
import Testimonials from './components/Testimonials';
import Certifications from './components/Certifications';
import Education from './components/Education';
import Contact from './components/Contact';
import Footer from './components/Footer';
import NotFound from './components/NotFound';
import WhatsAppButton from './components/WhatsAppButton';
import ChatWidget from './components/ChatWidget';
import useSeo from './hooks/useSeo';
import usePageView from './hooks/usePageView';
import { homeMeta } from './seo';

// The admin panel (Firebase Auth, editors, uploads) is loaded only on /admin,
// keeping it out of the public site's JavaScript bundle.
const AdminLogin = lazy(() => import('./admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const ProtectedRoute = lazy(() => import('./admin/ProtectedRoute'));

// Project and blog pages are separate chunks too, so the home page doesn't
// download them. The build waits for them
// when prerendering, and the browser keeps that HTML until the chunk loads.
const ProjectDetail = lazy(() => import('./components/ProjectDetail'));
const BlogList = lazy(() => import('./components/blog/BlogList'));
const BlogPost = lazy(() => import('./components/blog/BlogPost'));
const ReviewPage = lazy(() => import('./components/ReviewPage'));
const VueSchedulerPage = lazy(() => import('./components/VueSchedulerPage'));
const pageFallback = <div className="min-h-screen" />;
const page = (el) => <Suspense fallback={pageFallback}>{el}</Suspense>;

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
        <SkillFlow />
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
    <>
    <WhatsAppButton />
    <ChatWidget />
    <Routes>
      <Route path="/" element={<Portfolio />} />
      <Route path="/projects/:slug" element={page(<ProjectDetail />)} />
      <Route path="/blog" element={page(<BlogList />)} />
      <Route path="/blog/:slug" element={page(<BlogPost />)} />
      <Route path="/review" element={page(<ReviewPage />)} />
      <Route path="/vue-scheduler" element={page(<VueSchedulerPage />)} />
      <Route path="/vue-scheduler/:guide" element={page(<VueSchedulerPage />)} />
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
    </>
  );
}
