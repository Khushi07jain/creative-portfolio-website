import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATS, api, catName } from './lib';
import { motion, AnimatePresence } from 'framer-motion';

const LINKEDIN_URL = 'https://www.linkedin.com/in/mehekjain07/';

// Common search function
const matchesSearch = (item, search) => {
  const query = search.trim().toLowerCase();

  if (!query) return true;

  const searchableText = [
    item.title,
    item.description,
    item.category,
    catName(item.category)
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return searchableText.includes(query);
};

const fadeUp = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 }
  }
};

// ===================================
// SHELL COMPONENT
// ===================================

function Shell({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-30 bg-cream/95 backdrop-blur-xl border-b border-taupe/30">
        <div className="max-w-[1500px] mx-auto px-5 md:px-10 h-[76px] flex items-center justify-between gap-4">

          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="serif text-2xl md:text-3xl tracking-tight"
          >
            Mahak Jain<span className="text-choc">.</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-6 text-sm">
            <a href="/#work" className="link">Explore</a>
            <a href="/#categories" className="link">Categories</a>
            <a href="/#about" className="link">About</a>
            <a href="/#contact" className="link">Contact</a>
          </nav>

          {/* Mobile Hamburger Menu */}
          <div className="relative sm:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-2xl px-2 text-espresso"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? '✕' : '☰'}
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 top-12 w-52 bg-[#f8f5ef] shadow-xl rounded-xl p-5 flex flex-col gap-5 z-50 text-espresso"
                >
                  <a href="/#work" onClick={() => setMenuOpen(false)}>
                    Explore
                  </a>
                  <a href="/#categories" onClick={() => setMenuOpen(false)}>
                    Categories
                  </a>
                  <a href="/#about" onClick={() => setMenuOpen(false)}>
                    About
                  </a>
                  <a href="/#contact" onClick={() => setMenuOpen(false)}>
                    Contact
                  </a>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </header>

      <div className="pt-[76px]">
        {children}
      </div>

      <footer className="bg-espresso text-beige px-6 md:px-12 py-12">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between gap-5">

          <span className="serif text-2xl">
            Mahak Jain.
          </span>

          <span className="text-sm text-taupe">
            © {new Date().getFullYear()} All rights reserved.
          </span>

          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noreferrer"
            className="text-sm hover:text-white"
          >
            LinkedIn ↗
          </a>

        </div>
      </footer>
    </>
  );
}

// ===================================
// PROJECT PREVIEW
// ===================================

function ProjectPreview({ project, onClose }) {

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKey);

    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!project) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-espresso/95 overflow-y-auto px-4 py-8 md:p-10"
        onClick={onClose}
      >
        <div
          className="max-w-5xl mx-auto"
          onClick={(e) => e.stopPropagation()}
        >

          <div className="flex justify-between items-center mb-8">

            <div>
              <p className="text-beige text-xs uppercase tracking-[0.3em]">
                {catName(project.category)}
              </p>

              <h2 className="serif text-3xl md:text-5xl text-cream mt-2">
                {project.title}
              </h2>
            </div>

            <button
              onClick={onClose}
              className="rounded-full border border-cream/40 text-cream px-5 py-3 hover:bg-cream hover:text-espresso transition"
            >
              ✕
            </button>

          </div>

          {project.description && (
            <p className="text-beige mb-8 whitespace-pre-line">
              {project.description}
            </p>
          )}

          <div className="space-y-5">
            {(project.images || []).map((img, index) => (
              <img
                key={img.publicId || index}
                src={img.url}
                alt={project.title}
                className="w-full h-auto rounded-xl"
              />
            ))}
          </div>

        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ===================================
// HOME PAGE
// ===================================

export function Home() {

  const [works, setWorks] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  useEffect(() => {

    api('/projects')
      .then(setWorks)
      .catch((error) => {
        console.error('Projects loading error:', error);
        setWorks([]);
      });

    api('/certificates')
      .then(setCertificates)
      .catch((error) => {
        console.error('Certificates loading error:', error);
        setCertificates([]);
      });

  }, []);

  const filteredWorks = useMemo(() => {

    return works.filter((work) => {
      const matchesCategory =
        activeCategory === 'all' ||
        work.category === activeCategory;

      const searchMatches = matchesSearch(work, search);

      return matchesCategory && searchMatches;
    });

  }, [works, activeCategory, search]);

  return (
    <Shell>

      {/* PINTEREST STYLE GALLERY */}

      <section
        id="work"
        className="max-w-[1600px] mx-auto px-4 md:px-10 pt-8 md:pt-12 pb-20 scroll-mt-24"
      >

        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8"
        >

          <div>
            <p className="uppercase tracking-[0.3em] text-xs text-choc mb-3">
              Independent Creative Studio
            </p>

            <h1 className="serif text-4xl md:text-6xl">
              Discover my work<span className="text-choc">.</span>
            </h1>
          </div>

          <p className="text-sm text-choc max-w-xs">
            A visual collection of ideas, designs and creative stories.
          </p>

        </motion.div>

        {/* SEARCH */}

        <div className="mb-6">
          <div className="flex items-center gap-4 bg-beige rounded-full px-6 py-4 max-w-2xl">

            <span className="text-xl">⌕</span>

            <input
              type="search"
              placeholder="Search designs, projects, categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent outline-none border-none w-full text-sm placeholder:text-choc/60"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="text-xs text-choc shrink-0"
              >
                Clear ✕
              </button>
            )}

          </div>
        </div>

        {/* CATEGORY FILTERS */}

        <div className="flex gap-3 overflow-x-auto pb-5 mb-6">

          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`shrink-0 rounded-full px-6 py-3 text-xs transition ${
              activeCategory === 'all'
                ? 'bg-choc text-cream'
                : 'bg-beige hover:bg-taupe/40'
            }`}
          >
            All Work
          </button>

          {CATS.map((cat) => (

            <button
              type="button"
              key={cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={`shrink-0 rounded-full px-6 py-3 text-xs transition ${
                activeCategory === cat.slug
                  ? 'bg-choc text-cream'
                  : 'bg-beige hover:bg-taupe/40'
              }`}
            >
              {cat.name}
            </button>

          ))}

        </div>

        {/* MASONRY PHOTO GRID */}

        {filteredWorks.length === 0 ? (

          <div className="py-20 text-center border-t border-taupe">

            <p className="serif text-3xl mb-3">
              No designs found.
            </p>

            <p className="text-sm text-choc">
              Try another search or category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch('');
                setActiveCategory('all');
              }}
              className="mt-5 rounded-full bg-choc text-cream px-6 py-3 text-xs"
            >
              Clear all filters
            </button>

          </div>

        ) : (

          <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-3 md:gap-5">

            {filteredWorks.map((work, index) => (

              <motion.button
                key={work._id}
                type="button"
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: Math.min((index % 5) * 0.06, 0.3)
                }}
                onClick={() => setSelectedProject(work)}
                className="group relative block w-full mb-3 md:mb-5 break-inside-avoid overflow-hidden rounded-xl bg-beige text-left"
              >

                {work.images?.[0]?.url && (
                  <img
                    src={work.images[0].url}
                    alt={work.title || 'Creative project'}
                    loading={index < 10 ? 'eager' : 'lazy'}
                    className="w-full h-auto block transition-transform duration-700 group-hover:scale-105"
                  />
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-500 flex flex-col justify-end p-4">

                  <p className="serif text-xl md:text-2xl text-white">
                    {work.title}
                  </p>

                  <p className="text-xs text-white/80 mt-2">
                    {catName(work.category)} ↗
                  </p>

                </div>

              </motion.button>

            ))}

          </div>

        )}

        <p className="text-center text-xs text-choc mt-10">
          Showing {filteredWorks.length} creative project(s)
        </p>

      </section>

      {/* CATEGORIES */}

      <section
        id="categories"
        className="bg-beige py-24 px-6 md:px-12 scroll-mt-24"
      >

        <div className="max-w-[1400px] mx-auto">

          <p className="uppercase tracking-[0.3em] text-xs text-choc mb-4">
            Browse by interest
          </p>

          <h2 className="serif text-5xl md:text-7xl mb-14">
            Explore Categories
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

            {CATS.map((cat, index) => (

              <Link
                key={cat.slug}
                to={`/work/${cat.slug}`}
                className="group bg-cream rounded-2xl p-7 md:p-10 min-h-[190px] flex flex-col justify-between hover:bg-choc hover:text-cream transition duration-500"
              >

                <span className="text-xs text-choc group-hover:text-beige">
                  0{index + 1} / CATEGORY
                </span>

                <div>

                  <h3 className="serif text-3xl mb-3">
                    {cat.name}
                  </h3>

                  <p className="text-xs text-choc group-hover:text-beige leading-relaxed">
                    {cat.note}
                  </p>

                </div>

              </Link>

            ))}

          </div>

        </div>

      </section>

      {/* CERTIFICATES */}

      <section
        id="certificates"
        className="max-w-[1400px] mx-auto px-6 md:px-12 py-24"
      >

        <div className="mb-12">

          <p className="uppercase tracking-[0.3em] text-xs text-choc mb-4">
            Learning & Achievements
          </p>

          <h2 className="serif text-5xl md:text-7xl">
            Certificates
          </h2>

        </div>

        {certificates.length === 0 ? (

          <p className="serif text-2xl text-choc">
            Certificates coming soon.
          </p>

        ) : (

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">

            {certificates.map((certificate) => (

              <article key={certificate._id} className="group">

                <button
                  type="button"
                  onClick={() => setSelectedCertificate(certificate)}
                  className="w-full bg-beige rounded-xl overflow-hidden"
                >

                  <img
                    src={certificate.image?.url}
                    alt={certificate.title}
                    loading="lazy"
                    className="w-full aspect-[4/3] object-contain p-3 group-hover:scale-105 transition duration-500"
                  />

                </button>

                <h3 className="serif text-2xl mt-4">
                  {certificate.title}
                </h3>

                <p className="text-xs text-choc mt-2">
                  {certificate.issuer || 'JUNO'}

                  {certificate.date
                    ? ` · ${new Date(`${certificate.date}T00:00:00`).toLocaleDateString('en-IN')}`
                    : ''}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedCertificate(certificate)}
                  className="link text-sm mt-4"
                >
                  View Certificate ↗
                </button>

              </article>

            ))}

          </div>

        )}

      </section>

      {/* CERTIFICATE PREVIEW */}

      <AnimatePresence>

        {selectedCertificate && (

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCertificate(null)}
            className="fixed inset-0 z-50 bg-espresso/95 p-5 md:p-12 flex items-center justify-center"
          >

            <div
              className="max-w-5xl w-full"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="flex justify-between items-center mb-5">

                <p className="text-cream serif text-2xl">
                  {selectedCertificate.title}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedCertificate(null)}
                  className="text-cream border border-cream/50 px-5 py-2"
                >
                  Close ✕
                </button>

              </div>

              <img
                src={selectedCertificate.image?.url}
                alt={selectedCertificate.title}
                className="w-full max-h-[80vh] object-contain"
              />

            </div>

          </motion.div>

        )}

      </AnimatePresence>

      {/* ABOUT */}

      <section id="about" className="bg-beige py-24 px-6 md:px-12">

        <div className="max-w-[1300px] mx-auto grid md:grid-cols-2 gap-12 items-center">

          <div className="rounded-2xl overflow-hidden">

            <img
              src="/mahak.jpeg"
              alt="Mahak Jain"
              className="w-full max-h-[650px] object-cover hover:scale-105 transition duration-700"
            />

          </div>

          <div>

            <p className="uppercase tracking-[0.3em] text-xs text-choc mb-5">
              The creative mind
            </p>

            <h2 className="serif text-5xl md:text-7xl mb-8">
              About Mahak.
            </h2>

            <p className="leading-relaxed mb-6">
              Mahak Jain is a freelancer and content creator who designs
              posters, brand visuals and social media creatives.
              She turns ideas into clean, memorable designs that people notice.
            </p>

            <p className="leading-relaxed text-choc">
              Poster making, graphic design and content creation,
              all in one place. Available for freelance projects.
            </p>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-8 rounded-full bg-choc text-cream px-7 py-3 text-sm hover:bg-espresso transition"
            >
              Connect on LinkedIn ↗
            </a>

          </div>

        </div>

      </section>

      {/* CONTACT */}

      <section id="contact" className="bg-choc text-cream py-24 px-6 md:px-12">

        <div className="max-w-[1400px] mx-auto">

          <p className="uppercase tracking-[0.3em] text-xs text-beige mb-6">
            Let's create something beautiful
          </p>

          <h2 className="serif text-6xl md:text-9xl leading-none mb-12">
            Let's work
            <br />
            together<span className="text-beige">.</span>
          </h2>

          <a
            href="tel:+918223018413"
            className="serif text-3xl md:text-5xl hover:text-beige transition"
          >
            +91 82230 18413
          </a>

          <div className="flex flex-wrap gap-4 mt-10">

            <a
              href="tel:+918223018413"
              className="border border-cream rounded-full px-8 py-3 text-sm hover:bg-cream hover:text-choc transition"
            >
              Call
            </a>

            <a
              href="https://wa.me/918223018413"
              target="_blank"
              rel="noreferrer"
              className="border border-cream rounded-full px-8 py-3 text-sm hover:bg-cream hover:text-choc transition"
            >
              WhatsApp
            </a>

            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noreferrer"
              className="border border-cream rounded-full px-8 py-3 text-sm hover:bg-cream hover:text-choc transition"
            >
              LinkedIn ↗
            </a>

          </div>

          <p className="text-beige text-sm mt-12">
            Have a project in mind? Let's bring your ideas to life.
          </p>

        </div>

      </section>

      <ProjectPreview
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

    </Shell>
  );
}

// ===================================
// CATEGORY PAGE
// ===================================

export function Category() {

  const { slug } = useParams();

  const cat = CATS.find((category) => category.slug === slug);

  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {

    setItems(null);
    setSearch('');
    setOpen(null);

    api('/projects?category=' + encodeURIComponent(slug))
      .then(setItems)
      .catch((error) => {
        console.error('Category loading error:', error);
        setItems([]);
      });

    window.scrollTo(0, 0);

  }, [slug]);

  const filteredItems = useMemo(() => {

    return (items || []).filter((item) =>
      matchesSearch(item, search)
    );

  }, [items, search]);

  return (
    <Shell>

      <main className="max-w-[1500px] mx-auto px-5 md:px-10 py-16 min-h-screen">

        <Link to="/" className="link text-sm text-choc">
          ← Back to home
        </Link>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="py-14"
        >

          <p className="uppercase tracking-[0.3em] text-xs text-choc mb-5">
            Explore collection
          </p>

          <h1 className="serif text-6xl md:text-9xl">
            {cat?.name || 'Not Found'}.
          </h1>

          <p className="text-sm text-choc mt-6 max-w-lg">
            {cat?.note}
          </p>

        </motion.div>

        {/* CATEGORY NAVIGATION */}

        <div className="flex gap-3 overflow-x-auto border-y border-taupe py-5 mb-10">

          {CATS.map((category) => (

            <Link
              key={category.slug}
              to={`/work/${category.slug}`}
              className={`rounded-full px-5 py-3 text-xs shrink-0 transition ${
                category.slug === slug
                  ? 'bg-choc text-cream'
                  : 'bg-beige hover:bg-taupe/40'
              }`}
            >
              {category.name}
            </Link>

          ))}

        </div>

        {/* SEARCH */}

        <div className="bg-beige rounded-full px-6 py-4 flex items-center gap-3 max-w-xl mb-12">

          <span>⌕</span>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search in this collection..."
            className="bg-transparent outline-none w-full text-sm"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="text-xs text-choc shrink-0"
            >
              Clear ✕
            </button>
          )}

        </div>

        {items === null && (
          <p className="serif text-2xl">
            Loading creative work...
          </p>
        )}

        {items !== null && filteredItems.length === 0 && (
          <p className="serif text-3xl py-16">
            No projects found in this collection.
          </p>
        )}

        {/* MASONRY */}

        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 md:gap-6">

          {filteredItems.map((project, index) => (

            <motion.button
              key={project._id}
              type="button"
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (index % 4) * 0.07 }}
              onClick={() => setOpen(project)}
              className="group relative block w-full mb-4 md:mb-6 break-inside-avoid rounded-2xl overflow-hidden"
            >

              <img
                src={project.images?.[0]?.url}
                alt={project.title}
                loading="lazy"
                className="w-full h-auto transition-transform duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition flex items-end p-5">

                <p className="serif text-2xl text-white">
                  {project.title}
                </p>

              </div>

            </motion.button>

          ))}

        </div>

      </main>

      <ProjectPreview
        project={open}
        onClose={() => setOpen(null)}
      />

    </Shell>
  );
}