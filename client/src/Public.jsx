import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATS, api, catName } from './lib';

const LINKEDIN_URL = 'https://www.linkedin.com/in/mehekjain07/';

const Shell = ({ children }) => (
  <>
    <header className="fixed top-0 inset-x-0 z-30 bg-cream/90 backdrop-blur">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12 h-20 flex items-center justify-between">
        <Link to="/" className="serif text-2xl tracking-wide">Mahak Jain</Link>
        <nav className="flex flex-wrap items-center gap-4 md:gap-8 text-xs sm:text-sm">
          <a href="/#work" className="link">Work</a>
          <a href="/#categories" className="link hidden sm:inline">Portfolio</a>
          <a href="/#certificates" className="link">Certificates</a>
          <a href="/#about" className="link hidden sm:inline">About</a>
          <a href="/#contact" className="link hidden sm:inline">Contact</a>
          <Link to="/admin" className="link text-choc font-normal">Add photos</Link>
        </nav>
      </div>
    </header>

    {children}

    <Link to="/admin" className="fixed bottom-6 right-6 z-30 bg-choc text-cream px-6 py-3 text-sm shadow-lg hover:bg-espresso transition-colors">
      + Add photos
    </Link>

    <footer className="bg-espresso text-beige">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12 py-12 flex flex-col md:flex-row justify-between gap-4 text-sm">
        <span className="serif text-xl">Mahak Jain</span>
        <span className="text-taupe">© {new Date().getFullYear()} All rights reserved</span>
        <Link to="/admin" className="text-taupe hover:text-beige transition-colors">Studio login</Link>
      </div>
    </footer>
  </>
);

const tones = ['bg-beige', 'bg-taupe/50', 'bg-choc/70', 'bg-beige', 'bg-taupe/40'];

const spans = [
  'md:col-span-7 aspect-[4/5]',
  'md:col-span-5 md:mt-28 aspect-square',
  'md:col-span-4 aspect-[3/4]',
  'md:col-span-8 md:mt-16 aspect-[16/10]',
  'md:col-span-6 md:col-start-4 aspect-[4/3]',
];

export function Home() {
  const [works, setWorks] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  useEffect(() => {
    api('/projects?limit=5').then(setWorks).catch(() => {});
    api('/certificates').then(setCertificates).catch(() => setCertificates([]));
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedCertificate(null);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <Shell>

      {/* HERO SECTION */}
      <section className="min-h-screen flex flex-col justify-end px-6 md:px-12 pb-16 pt-32 mx-auto max-w-[1400px]">
        <h1 className="rise text-[15vw] md:text-[11vw] leading-[0.9] -ml-1">
          Quiet<br />design for<br />lasting brands
        </h1>

        <div className="rise mt-12 flex flex-col md:flex-row justify-between gap-6 border-t border-taupe pt-6 text-sm" style={{ animationDelay: '.3s' }}>
          <p>Freelance designer and content creator.</p>
          <p className="max-w-sm">Identity, packaging, editorial and digital work for people who value restraint.</p>
        </div>
      </section>

      {/* INTRO SECTION */}
      <section className="px-6 md:px-12 py-32 mx-auto max-w-[1400px] grid md:grid-cols-12">
        <p className="serif md:col-span-8 md:col-start-5 text-3xl md:text-5xl leading-tight">
          I design identities and printed objects that feel considered from the first glance — built on proportion, material and a clear point of view.
        </p>
      </section>

      {/* SELECTED WORKS */}
      <section id="work" className="px-6 md:px-12 pb-32 mx-auto max-w-[1400px]">
        <h2 className="text-4xl md:text-6xl mb-16">Selected works</h2>

        <div className="grid md:grid-cols-12 gap-6 md:gap-10">
          {[0, 1, 2, 3, 4].map((i) => {
            const w = works[i];

            return (
              <Link
                key={i}
                to={w ? `/work/${w.category}` : '/work/brand-identity'}
                className={`group relative overflow-hidden block ${spans[i]} ${tones[i]}`}
              >
                {w?.images[0] && (
                  <img
                    src={w.images[0].url}
                    alt={w.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                  />
                )}

                <div className="absolute inset-x-0 bottom-0 p-5 bg-espresso/70 text-cream translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                  <p className="serif text-2xl">{w?.title || 'Your project here'}</p>
                  <p className="text-xs text-beige">{catName(w?.category || 'brand-identity')}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PORTFOLIO CATEGORIES */}
      <section id="categories" className="bg-beige">
        <div className="px-6 md:px-12 py-28 mx-auto max-w-[1400px]">
          <h2 className="text-4xl md:text-6xl mb-16">Portfolio</h2>

          {CATS.map((c) => (
            <Link
              key={c.slug}
              to={`/work/${c.slug}`}
              className="group flex flex-col md:flex-row md:items-baseline justify-between gap-2 border-t border-taupe py-7 transition-all duration-500 hover:pl-6 hover:bg-cream/60"
            >
              <span className="serif text-3xl md:text-5xl">{c.name}</span>
              <span className="text-sm text-choc md:max-w-xs">{c.note}</span>
            </Link>
          ))}

          <div className="border-t border-taupe" />
        </div>
      </section>

      {/* CERTIFICATES SECTION */}
      <section id="certificates" className="px-6 md:px-12 py-28 mx-auto max-w-[1400px] scroll-mt-24">

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-choc mb-4">
              Learning & achievements
            </p>
            <h2 className="text-4xl md:text-6xl">Certificates</h2>
          </div>

          <p className="text-sm text-choc max-w-sm">
            A collection of courses and creative skills developed along the way.
          </p>
        </div>

        {certificates.length === 0 ? (
          <p className="serif text-2xl text-choc border-t border-taupe pt-8">
            Certificates will be displayed here soon.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {certificates.map((certificate) => (
              <article key={certificate._id} className="group border-t border-taupe pt-5">

                <button
                  type="button"
                  onClick={() => setSelectedCertificate(certificate)}
                  className="block w-full text-left overflow-hidden bg-beige"
                >
                  <img
                    src={certificate.image?.url}
                    alt={`${certificate.title} certificate`}
                    className="w-full aspect-[4/3] object-contain transition-transform duration-700 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </button>

                <h3 className="serif text-2xl mt-5">{certificate.title}</h3>

                <p className="text-sm text-choc mt-2">
                  {certificate.issuer || 'JUNO'}
                  {certificate.date
                    ? ` · ${new Date(`${certificate.date}T00:00:00`).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}`
                    : ''}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedCertificate(certificate)}
                  className="link text-sm mt-4"
                >
                  View certificate ↗
                </button>

              </article>
            ))}
          </div>
        )}
      </section>

      {/* CERTIFICATE POPUP */}
      {selectedCertificate && (
        <div
          className="fixed inset-0 z-50 bg-espresso/95 overflow-y-auto px-5 py-10 md:p-12"
          role="dialog"
          aria-modal="true"
          aria-label={selectedCertificate.title}
          onClick={() => setSelectedCertificate(null)}
        >
          <div
            className="max-w-5xl mx-auto min-h-full flex flex-col items-end justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedCertificate(null)}
              className="text-cream border border-cream/50 px-5 py-2 mb-5 hover:bg-cream hover:text-espresso transition-colors"
            >
              Close ✕
            </button>

            <img
              src={selectedCertificate.image?.url}
              alt={`${selectedCertificate.title} certificate`}
              className="w-full h-auto max-h-[82vh] object-contain bg-white"
            />

            <p className="text-cream text-sm mt-4 self-start">
              {selectedCertificate.title} · {selectedCertificate.issuer || 'JUNO'}
            </p>
          </div>
        </div>
      )}

      {/* ABOUT SECTION */}
      <section
        id="about"
        className="px-6 md:px-12 py-32 mx-auto max-w-[1400px] grid md:grid-cols-12 gap-12"
      >
        <div className="md:col-span-5 aspect-[3/4] overflow-hidden bg-taupe/50">
          <img
            src="/mahak.jpeg"
            alt="Mahak Jain - Graphic Designer"
            className="w-full h-full object-cover object-center"
          />
        </div>

        <div className="md:col-span-6 md:col-start-7 self-center">
          <h2 className="text-4xl md:text-6xl mb-8">About Mahak</h2>

          <p className="leading-relaxed mb-5">
            Mahak Jain is a freelancer and content creator who designs posters,
            brand visuals and social media creatives. She turns ideas into clean,
            memorable designs that people notice.
          </p>

          <p className="leading-relaxed text-choc">
            Poster making, graphic design and content creation, all in one place.
            Available for freelance projects.
          </p>

          {/* LINKEDIN IN ABOUT */}
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-6 border border-choc px-6 py-3 text-sm hover:bg-choc hover:text-cream transition-colors"
          >
            LinkedIn Profile ↗
          </a>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="bg-choc text-cream">
        <div className="px-6 md:px-12 py-32 mx-auto max-w-[1400px]">

          <h2 className="text-5xl md:text-8xl mb-12">
            Let's work together
          </h2>

          <a
            href="tel:+918223018413"
            className="serif text-3xl md:text-6xl link"
          >
            +91 82230 18413
          </a>

          <div className="mt-10 flex flex-wrap gap-4 text-sm">

            <a
              href="tel:+918223018413"
              className="border border-cream px-8 py-3 hover:bg-cream hover:text-choc transition-colors"
            >
              Call
            </a>

            <a
              href="https://wa.me/918223018413"
              target="_blank"
              rel="noreferrer"
              className="border border-cream px-8 py-3 hover:bg-cream hover:text-choc transition-colors"
            >
              WhatsApp
            </a>

            {/* LINKEDIN IN CONTACT */}
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-cream px-8 py-3 hover:bg-cream hover:text-choc transition-colors"
            >
              LinkedIn ↗
            </a>

          </div>

          <p className="mt-8 text-beige text-sm">
            Tell me about your project and timeline. I will get back to you soon.
          </p>

        </div>
      </section>

    </Shell>
  );
}

export function Category() {
  const { slug } = useParams();
  const cat = CATS.find((c) => c.slug === slug);

  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    setItems(null);
    api('/projects?category=' + slug).then(setItems).catch(() => setItems([]));
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  return (
    <Shell>
      <main className="px-6 md:px-12 pt-40 pb-32 mx-auto max-w-[1400px] min-h-screen">

        <h1 className="rise text-5xl md:text-8xl mb-4">
          {cat?.name || 'Not found'}
        </h1>

        <p className="mb-12 text-choc">{cat?.note}</p>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm mb-16 border-y border-taupe py-4">
          {CATS.map((c) => (
            <Link
              key={c.slug}
              to={`/work/${c.slug}`}
              className={`link ${c.slug === slug ? 'text-choc font-normal' : 'text-taupe'}`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        {items && items.length === 0 && (
          <p className="serif text-3xl text-choc">
            New work is being added to this collection.
          </p>
        )}

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-8">
          {(items || []).map((p) => (
            <button
              key={p._id}
              onClick={() => setOpen(p)}
              className="group relative block w-full mb-8 overflow-hidden text-left break-inside-avoid"
            >
              <img
                src={p.images[0]?.url}
                alt={p.title}
                className="w-full transition-transform duration-[1200ms] group-hover:scale-105"
              />

              <span className="absolute inset-0 bg-espresso/0 group-hover:bg-espresso/60 transition-colors duration-500 flex items-end p-5">
                <span className="serif text-2xl text-cream opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  {p.title}
                </span>
              </span>
            </button>
          ))}
        </div>

      </main>

      {/* PROJECT DETAIL POPUP */}
      {open && (
        <div className="fixed inset-0 z-40 bg-cream overflow-y-auto" role="dialog" aria-modal="true">
          <div className="max-w-4xl mx-auto px-6 py-16">

            <button onClick={() => setOpen(null)} className="link text-sm mb-10">
              Close
            </button>

            <h2 className="text-4xl md:text-6xl mb-4">{open.title}</h2>

            <p className="text-choc whitespace-pre-line mb-12 max-w-xl">
              {open.description}
            </p>

            {open.images.map((i) => (
              <img
                key={i.publicId}
                src={i.url}
                alt={open.title}
                className="w-full mb-8"
              />
            ))}

          </div>
        </div>
      )}

    </Shell>
  );
}