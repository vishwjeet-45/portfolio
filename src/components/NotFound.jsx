import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import useSeo from '../hooks/useSeo';
import { ROLE } from '../seo';

export default function NotFound() {
  useSeo({
    title: 'Page not found | Vishwjeet Kumar',
    description: `This page does not exist. Visit the portfolio of Vishwjeet Kumar, ${ROLE}.`,
    path: '/404',
    noindex: true,
  });
  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center gap-5 px-6 text-center bg-aurora">
      <p className="text-[clamp(72px,14vw,140px)] font-extrabold leading-none text-gradient">404</p>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-text-dim max-w-[420px]">The page you are looking for doesn't exist or has moved.</p>
      <Link to="/" className="btn-primary">
        <ArrowLeft size={16} aria-hidden="true" /> Back to portfolio
      </Link>
    </main>
  );
}
