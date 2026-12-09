import { Mail, MapPin, Phone, Download } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import { useContent } from '../context/ContentContext';
import { SectionHeading, SocialLinks, whatsappLink } from './ui';
import ShareButton from './ShareButton';
import ContactForm from './ContactForm';

export default function Contact() {
  const { content } = useContent();
  const { hero, footer: f } = content;
  const email = f.ctaEmail || hero.email;
  const phone = f.ctaPhone || hero.phone;
  const whatsapp = whatsappLink(hero);

  const items = [
    { Icon: Mail, label: 'Email', value: email, href: `mailto:${email}` },
    whatsapp && { Icon: FaWhatsapp, label: 'WhatsApp', value: hero.whatsapp || phone, href: whatsapp, external: true },
    { Icon: Phone, label: 'Phone', value: phone, href: `tel:${phone.replace(/\s+/g, '')}` },
    { Icon: MapPin, label: 'Location', value: hero.location },
  ].filter(Boolean);

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-7">
        <div className="glass rounded-3xl p-3 sm:p-10 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue/25 blur-3xl pointer-events-none" aria-hidden="true" />
          <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] items-start">
            <div>
              <SectionHeading id="contact-title" title="Get In Touch" sub={f.heading} />
              <p className="-mt-4 text-text-body text-[15.5px] max-w-[460px]">{f.subtext}</p>

              <address className="not-italic grid gap-1.5 mt-6">
                {items.map(({ Icon, label, value, href, external }) => {
                  const inner = (
                    <>
                      <span className="w-11 h-11 shrink-0 rounded-full bg-blue/15 border border-blue/30 flex items-center justify-center text-teal" aria-hidden="true">
                        <Icon size={19} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[12px] text-text-dim">{label}</span>
                        <span className="block text-[15px] text-text font-semibold break-words">{value}</span>
                      </span>
                    </>
                  );
                  return href ? (
                    <a
                      key={label}
                      href={href}
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="flex items-center gap-3.5 rounded-2xl p-2.5 -ml-2.5 hover:bg-white/[0.04] transition-colors"
                    >
                      {inner}
                    </a>
                  ) : (
                    <div key={label} className="flex items-center gap-3.5 rounded-2xl p-2.5 -ml-2.5">
                      {inner}
                    </div>
                  );
                })}
              </address>
              <SocialLinks socials={f.socials || []} className="mt-4" />

              <div className="flex flex-wrap gap-3 mt-7">
                <a href={hero.resumeUrl} download="Vishwjeet_Kumar_Resume.pdf" target="_blank" rel="noopener noreferrer" className="btn-outline">
                  <Download size={16} aria-hidden="true" /> Download CV
                </a>
                <ShareButton variant="button" label="Share Portfolio" />
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-bg/40 p-4 sm:p-7">
              <h3 className="text-[20px] font-bold">Send me a message</h3>
              <p className="mt-1 mb-5 text-[14px] text-text-dim">Have a project, job offer or question? I usually reply within 24 hours.</p>
              <ContactForm email={email} whatsapp={whatsapp} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
