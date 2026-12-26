import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATS, api, catName } from './lib';
import { m, AnimatePresence } from 'framer-motion';

const Motion = m;

const LINKEDIN = 'https://www.linkedin.com/in/mehekjain07/';
const PHONE = '8223018413';
const PROFILE_CACHE_KEY = 'mehak_profile_cache';

const PHOTOS = {
  about: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800',
  inspiration1: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600',
  inspiration2: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600',
  inspiration3: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600',
};

/* ---------------- PROFILE CACHE ---------------- */

const getCachedProfile = () => {
  try {
    const cached = localStorage.getItem(PROFILE_CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error('Profile cache reading error:', error);
    return null;
  }
};

const saveProfileCache = (profile) => {
  try {
    if (profile) {
      localStorage.setItem(
        PROFILE_CACHE_KEY,
        JSON.stringify(profile)
      );
    }
  } catch (error) {
    console.error('Profile cache saving error:', error);
  }
};

/* ---------------- RESPONSIVE IMAGE OPTIMISATION ---------------- */

const getOptimizedUrl = (url, width = 800) => {
  if (!url || typeof url !== 'string') return '';

  try {
    if (
      url.includes('res.cloudinary.com') &&
      url.includes('/upload/')
    ) {
      return url.replace(
        '/upload/',
        `/upload/f_auto,q_auto:eco,w_${width},c_limit/`
      );
    }

    if (url.includes('images.unsplash.com')) {
      const imageUrl = new URL(url);

      imageUrl.searchParams.set('auto', 'format');
      imageUrl.searchParams.set('fit', 'max');
      imageUrl.searchParams.set('w', width);
      imageUrl.searchParams.set('q', '75');

      return imageUrl.toString();
    }

    return url;
  } catch (error) {
    console.error('Image optimisation error:', error);
    return url;
  }
};

const getResponsiveImage = (
  url,
  widths = [320, 480, 640, 800, 1200]
) => {
  if (!url || typeof url !== 'string') {
    return { src: '', srcSet: undefined };
  }

  if (
    !url.includes('images.unsplash.com') &&
    !url.includes('res.cloudinary.com')
  ) {
    return {
      src: url,
      srcSet: undefined,
    };
  }

  const srcSet = widths
    .map((width) => `${getOptimizedUrl(url, width)} ${width}w`)
    .join(', ');

  return {
    src: getOptimizedUrl(url, widths[2] || 640),
    srcSet,
  };
};

const optimizeImage = (url, width = 900) => {
  return getOptimizedUrl(url, width);
};

const getImage = (item, width = 900) => {
  if (!item) return '';

  const image =
    item.images?.[0] ||
    item.image ||
    item.thumbnail ||
    item.file;

  const url =
    typeof image === 'string'
      ? image
      : image?.url || '';

  return optimizeImage(url, width);
};

const getCertificateImage = (item) => {
  const image =
    item?.image ||
    item?.file ||
    item?.certificate;

  const url =
    typeof image === 'string'
      ? image
      : image?.url || '';

  return optimizeImage(url, 1100);
};

/* ---------------- NAVBAR ---------------- */

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    ['Home', '/#home'],
    ['About', '/#about'],
    ['Portfolio', '/#work'],
    ['Certificates', '/#certificates'],
    ['Contact', '/#contact'],
  ];

  return (
    <header className="absolute top-0 inset-x-0 z-50 px-4 md:px-10 pt-4">
      <nav className="max-w-[1450px] mx-auto bg-[#48231F] text-[#F8F0E6] rounded-full px-5 md:px-9 py-4 flex items-center justify-between shadow-lg">

        <Link to="/" className="font-serif text-2xl tracking-wider">
          MJ<span className="text-[#C99D91]">.</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 lg:gap-9 text-[10px] uppercase tracking-[0.18em]">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              className="hover:text-[#D9B9B0] transition whitespace-nowrap"
            >
              {label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <a href="/#contact" className="text-xl" aria-label="Contact">
            ☎
          </a>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-2xl"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? '×' : '☰'}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="md:hidden max-w-[1450px] mx-auto mt-3 bg-[#48231F] text-[#F8F0E6] rounded-2xl p-5 shadow-lg">
          <div className="flex flex-col gap-5 text-xs uppercase tracking-[0.2em]">
            {links.map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="hover:text-[#D9B9B0] transition"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

/* ---------------- COMMON COMPONENTS ---------------- */

function Eyebrow({ children, light = false }) {
  return (
    <p
      className={`text-[10px] uppercase tracking-[0.35em] mb-4 ${
        light ? 'text-[#F0D8CC]' : 'text-[#65443D]'
      }`}
    >
      {children}
    </p>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-12">
      <Eyebrow>{eyebrow}</Eyebrow>

      <h2 className="font-serif text-4xl md:text-6xl text-[#482B25]">
        {title}
      </h2>

      {description && (
        <p className="text-sm text-[#65443D] mt-4 max-w-xl leading-7">
          {description}
        </p>
      )}
    </div>
  );
}

/* ---------------- FOOTER ---------------- */

function Footer() {
  return (
    <footer className="bg-[#351916] text-[#F5EDE3] px-6 md:px-16 pt-16 pb-8">
      <div className="max-w-[1450px] mx-auto">

        <div className="grid md:grid-cols-2 gap-10 items-end pb-14 border-b border-white/15">
          <div>
            <Eyebrow light>Thank you for visiting</Eyebrow>

            <h2 className="font-serif text-5xl md:text-7xl">
              Let's create<br />something beautiful.
            </h2>
          </div>

          <div className="md:text-right">
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="inline-block border border-[#D9B9B0] rounded-full px-8 py-4 text-xs tracking-widest hover:bg-[#F5EDE3] hover:text-[#48231F] transition"
            >
              CONNECT WITH ME ↗
            </a>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between gap-5 pt-8 text-[10px] tracking-widest uppercase text-[#C9AFA5]">
          <p>
            © {new Date().getFullYear()} Mehak Jain. All rights reserved.
          </p>

          <p>Designed with creativity & passion</p>
        </div>
      </div>
    </footer>
  );
}

/* ---------------- PROFILE PHOTO ---------------- */

function ProfilePhoto({
  profile,
  fallback = PHOTOS.about,
  className = '',
}) {
  const image = getResponsiveImage(
    profile?.image?.url || fallback,
    [240, 320, 480, 640, 800]
  );

  return (
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes="(max-width: 768px) 120px, 320px"
      alt="Mehak Jain"
      width="800"
      height="1000"
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}

/* ---------------- SKELETONS ---------------- */

function ProjectSkeleton() {
  return (
    <div className="break-inside-avoid animate-pulse">
      <div className="rounded-[18px] overflow-hidden bg-[#EAE0D5] aspect-[4/5]" />

      <div className="pt-4 pb-3">
        <div className="h-3 bg-[#EAE0D5] rounded w-1/3" />
        <div className="h-5 bg-[#EAE0D5] rounded w-3/4 mt-3" />
        <div className="h-3 bg-[#EAE0D5] rounded w-full mt-3" />
      </div>
    </div>
  );
}

function CertificateSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/3] rounded-[18px] bg-[#DCCEC0]" />

      <div className="pt-5">
        <div className="h-3 bg-[#DCCEC0] rounded w-1/3" />
        <div className="h-5 bg-[#DCCEC0] rounded w-3/4 mt-3" />
        <div className="h-3 bg-[#DCCEC0] rounded w-1/2 mt-3" />
      </div>
    </div>
  );
}

/* ---------------- HERO ---------------- */

function Hero({ profile }) {
  const heroUrl = profile?.heroImage?.url || '';

  const heroImage = getResponsiveImage(
    heroUrl,
    [480, 640, 800, 1200, 1600]
  );

  return (
    <section id="home" className="pt-28 px-4 md:px-10 pb-16">
      <div className="max-w-[1450px] mx-auto">

        <div className="relative h-[570px] md:h-[760px] rounded-[28px] overflow-hidden bg-transparent">

          {heroImage.src && (
            <img
              key={heroUrl}
              src={heroImage.src}
              srcSet={heroImage.srcSet}
              sizes="(max-width: 768px) calc(100vw - 32px), calc(100vw - 80px)"
              alt="Mehak Jain"
              width="1450"
              height="760"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#21100D]/90 via-black/20 to-black/25" />

          <div className="absolute top-8 left-8 md:top-12 md:left-12 text-white">
            <p className="text-[9px] md:text-[11px] tracking-[0.4em] uppercase drop-shadow-md">
              Welcome to my creative world
            </p>
          </div>

          <div className="absolute bottom-10 left-7 md:bottom-16 md:left-14 text-white max-w-3xl">
            <p className="text-[10px] tracking-[0.4em] uppercase mb-5 text-[#F0D8CC]">
              Graphic Designer · Visual Storyteller
            </p>

            <h1 className="font-serif text-6xl sm:text-7xl md:text-[110px] leading-[0.95] font-light drop-shadow-md">
              Mehak Jain
            </h1>

            <p className="text-sm md:text-base text-white mt-7 max-w-md leading-7 drop-shadow-md">
              Transforming creative ideas into beautiful visual experiences
              through design, imagination and detail.
            </p>

            <a
              href="#work"
              className="inline-block mt-8 bg-[#F4EDE3] text-[#48231F] rounded-full px-8 py-4 text-[10px] uppercase tracking-[0.2em] hover:bg-[#D9B9B0] transition"
            >
              Explore My Work ↗
            </a>
          </div>

          <div className="absolute bottom-9 right-8 md:bottom-14 md:right-14 w-24 h-32 md:w-36 md:h-48 rounded-2xl overflow-hidden border-4 border-[#F4EDE3] shadow-2xl">
            <ProfilePhoto
              profile={profile}
              fallback={PHOTOS.about}
              className="w-full h-full object-cover"
            />
          </div>

        </div>

        <div className="flex justify-between items-center mt-5 px-2 text-[9px] uppercase tracking-[0.25em] text-[#65443D]">
          <span>Independent Creative Portfolio</span>
          <span>01 — 09</span>
        </div>
      </div>
    </section>
  );
}

/* ---------------- ABOUT ---------------- */

function About({ profile }) {
  const photos = [
    profile?.aboutImage1?.url || PHOTOS.inspiration1,
    profile?.aboutImage2?.url || PHOTOS.inspiration2,
    profile?.aboutImage3?.url || PHOTOS.inspiration3,
  ];

  return (
    <section id="about" className="px-6 md:px-16 py-24">
      <div className="max-w-[1350px] mx-auto">

        <div className="grid md:grid-cols-2 gap-14 items-center">

          <div className="flex items-center gap-4 md:gap-6">
            {photos.map((photo, index) => {
              const image = getResponsiveImage(
                photo,
                [160, 240, 320, 480, 640]
              );

              return (
                <div
                  key={index}
                  className={`overflow-hidden rounded-full ${
                    index === 1
                      ? 'w-32 h-44 md:w-44 md:h-60'
                      : 'w-24 h-32 md:w-36 md:h-48'
                  }`}
                >
                  <img
                    src={image.src}
                    srcSet={image.srcSet}
                    sizes={
                      index === 1
                        ? '(max-width: 768px) 128px, 176px'
                        : '(max-width: 768px) 96px, 144px'
                    }
                    alt={`Creative inspiration ${index + 1}`}
                    width="500"
                    height="600"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            })}
          </div>

          <div>
            <Eyebrow>Behind the designs</Eyebrow>

            <h2 className="font-serif text-4xl md:text-6xl leading-tight">
              Creativity is not just what I do.
              <span className="italic text-[#65443D]">
                {' '}It's who I am.
              </span>
            </h2>

            <p className="text-sm text-[#65443D] leading-8 mt-7">
              I am Mehak Jain, a graphic designer passionate about creating
              meaningful visual identities, beautiful compositions and
              memorable designs.
            </p>

            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-7 text-[10px] uppercase tracking-[0.2em] border-b border-[#48231F] pb-2"
            >
              Know More About Me ↗
            </a>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-24">

          <div className="bg-[#E8DCCF] p-5 md:p-8 rounded-[26px]">
            <div className="h-[350px] md:h-[470px] overflow-hidden rounded-[18px]">
              <ProfilePhoto
                profile={profile}
                fallback={PHOTOS.about}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="pt-7">
              <Eyebrow>The creative mind</Eyebrow>

              <h3 className="font-serif text-4xl">
                Mehak Jain
              </h3>

              <p className="text-xs text-[#65443D] mt-3">
                Graphic Designer & Visual Artist
              </p>
            </div>
          </div>

          <div className="bg-[#48231F] rounded-[26px] p-6 md:p-12 flex items-center justify-center">
            <div className="bg-[#F4EDE3] rounded-[22px] p-7 md:p-10 w-full max-w-[440px]">

              <div className="flex items-center gap-5">
                <div className="w-20 h-20 rounded-full overflow-hidden">
                  <ProfilePhoto
                    profile={profile}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div>
                  <h3 className="font-serif text-2xl">
                    Mehak Jain
                  </h3>

                  <p className="text-xs text-[#65443D] mt-1">
                    Creative Studio
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#65443D] leading-7 mt-7">
                Creating thoughtful designs, exploring aesthetics and
                bringing ideas to life through visual storytelling.
              </p>

              <div className="grid grid-cols-3 text-center py-8 border-b border-[#DCCEC0]">
                <div>
                  <p className="font-serif text-3xl">01</p>
                  <p className="text-[9px] uppercase tracking-wider mt-1">
                    Designer
                  </p>
                </div>

                <div>
                  <p className="font-serif text-3xl">∞</p>
                  <p className="text-[9px] uppercase tracking-wider mt-1">
                    Ideas
                  </p>
                </div>

                <div>
                  <p className="font-serif text-3xl">♥</p>
                  <p className="text-[9px] uppercase tracking-wider mt-1">
                    Passion
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mt-7">
                <a
                  href={LINKEDIN}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center bg-[#48231F] text-white rounded-full py-3 text-[10px] uppercase tracking-wider"
                >
                  LinkedIn
                </a>

                <a
                  href="#contact"
                  className="flex-1 text-center border border-[#48231F] rounded-full py-3 text-[10px] uppercase tracking-wider"
                >
                  Connect
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
/* ---------------- CATEGORIES ---------------- */

function Categories({ projects, loading, error }) {
  return (
    <section className="px-6 md:px-16 py-24 bg-[#EAE0D5]">
      <div className="max-w-[1450px] mx-auto">

        <SectionHeading
          eyebrow="Explore my collections"
          title="Creative Categories"
          description="A curated collection of visual stories, campaigns and creative explorations."
        />

        <div className="grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-8">
          {CATS.map((cat, index) => {
            const categoryProjects = projects.filter(
              (project) => project.category === cat.slug
            );

            const fallback = [
              PHOTOS.inspiration1,
              PHOTOS.inspiration2,
              PHOTOS.inspiration3,
            ][index % 3];

            const categoryImage =
              getImage(categoryProjects[0], 700) || fallback;

            const responsiveCategoryImage = getResponsiveImage(
              categoryImage,
              [240, 320, 480, 640, 800]
            );

            return (
              <Link
                to={`/work/${cat.slug}`}
                key={cat.slug}
                className="group"
              >
                <div className="relative aspect-[4/5] rounded-[20px] overflow-hidden bg-[#DCCEC0]">

                  <img
                    src={responsiveCategoryImage.src}
                    srcSet={responsiveCategoryImage.srcSet}
                    sizes="(max-width: 768px) 50vw, 33vw"
                    alt={cat.name}
                    width="700"
                    height="875"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#24100E]/80 via-transparent to-transparent" />

                  <div className="absolute top-5 left-5 text-white text-[10px] tracking-widest drop-shadow-md">
                    0{index + 1}
                  </div>

                  <div className="absolute bottom-6 left-5 right-5 text-white">
                    <h3 className="font-serif text-xl md:text-3xl">
                      {cat.name}
                    </h3>

                    <p className="text-[10px] mt-3 text-white drop-shadow-md">
                      {loading
                        ? 'Loading works...'
                        : error
                          ? 'Works unavailable'
                          : `${categoryProjects.length} Creative Works`}
                    </p>

                    <div className="mt-4 text-xs border-t border-white/40 pt-4 flex justify-between">
                      <span>Explore Collection</span>
                      <span>↗</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- PROJECTS ---------------- */

function Projects({ projects, loading, error }) {
  return (
    <section id="work" className="px-6 md:px-16 py-24">
      <div className="max-w-[1450px] mx-auto">

        <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-5 mb-12">
          <SectionHeading
            eyebrow="A selection of my work"
            title="The Portfolio"
            description="A visual journey through my creative projects and design explorations."
          />

          <p className="text-[10px] uppercase tracking-[0.2em] text-[#65443D] mb-12">
            {loading
              ? 'Loading projects...'
              : error
                ? 'Projects unavailable'
                : `${projects.length} Projects`}
          </p>
        </div>

        {loading ? (
          <div className="columns-2 md:columns-3 gap-5 md:gap-8 space-y-5 md:space-y-8">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <ProjectSkeleton key={item} />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-[#EAE0D5] rounded-2xl">
            <h3 className="font-serif text-3xl">
              Unable to load projects
            </h3>

            <p className="text-sm text-[#65443D] mt-3">
              Please refresh the page and try again.
            </p>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20 bg-[#EAE0D5] rounded-2xl">
            <h3 className="font-serif text-3xl">
              Coming Soon
            </h3>

            <p className="text-sm text-[#65443D] mt-3">
              New creative projects will appear here.
            </p>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 gap-5 md:gap-8 space-y-5 md:space-y-8">
            {projects.map((project) => {
              const originalImage =
                project.images?.[0] ||
                project.image ||
                project.thumbnail ||
                project.file;

              const originalUrl =
                typeof originalImage === 'string'
                  ? originalImage
                  : originalImage?.url || '';

              const image = getResponsiveImage(
                originalUrl,
                [320, 480, 640, 800, 1200]
              );

              return (
                <div
                  key={project._id}
                  className="break-inside-avoid group"
                >
                  <div className="rounded-[18px] overflow-hidden bg-[#EAE0D5]">
                    {image.src && (
                      <img
                        src={image.src}
                        srcSet={image.srcSet}
                        sizes="(max-width: 768px) 50vw, 33vw"
                        alt={project.title}
                        width="900"
                        height="1100"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                  </div>

                  <div className="pt-4 pb-3">
                    <p className="text-[9px] uppercase tracking-[0.2em] text-[#65443D]">
                      {catName(project.category)}
                    </p>

                    <h3 className="font-serif text-xl md:text-2xl mt-2">
                      {project.title}
                    </h3>

                    {project.description && (
                      <p className="text-xs text-[#65443D] leading-6 mt-2">
                        {project.description}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- CERTIFICATES ---------------- */

function Certificates({ certificates, loading, error }) {
  const [selected, setSelected] = useState(null);

  return (
    <section id="certificates" className="px-6 md:px-16 py-24 bg-[#EAE0D5]">
      <div className="max-w-[1450px] mx-auto">

        <SectionHeading
          eyebrow="Learning & achievements"
          title="Certificates"
          description="A collection of learning milestones, achievements and professional certifications."
        />

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">
            {[1, 2, 3].map((item) => (
              <CertificateSkeleton key={item} />
            ))}
          </div>
        ) : error ? (
          <p className="text-[#65443D] py-12">
            Unable to load certificates. Please refresh the page.
          </p>
        ) : certificates.length === 0 ? (
          <p className="text-[#65443D] py-12">
            Certificates will be displayed here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">
            {certificates.map((cert) => (
              <button
                key={cert._id}
                onClick={() => setSelected(cert)}
                className="text-left group"
              >
                <div className="aspect-[4/3] rounded-[18px] bg-[#F4EDE3] p-3 overflow-hidden">
                  {getCertificateImage(cert) && (
                    <img
                      src={getCertificateImage(cert)}
                      alt={cert.title || cert.name}
                      width="1100"
                      height="825"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="pt-5">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-[#65443D]">
                    Achievement
                  </p>

                  <h3 className="font-serif text-2xl mt-2">
                    {cert.title || cert.name}
                  </h3>

                  <p className="text-xs text-[#65443D] mt-2">
                    {cert.issuer || cert.organization || ''}
                  </p>

                  <p className="text-[10px] uppercase tracking-widest mt-4">
                    View Certificate ↗
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        <AnimatePresence>
          {selected && (
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4"
            >
              <Motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="relative bg-[#F4EDE3] rounded-[20px] max-w-4xl w-full max-h-[90vh] p-5 overflow-y-auto"
              >
                <button
                  onClick={() => setSelected(null)}
                  className="absolute top-3 right-4 text-3xl text-[#48231F]"
                  aria-label="Close certificate"
                >
                  ×
                </button>

                <div className="pt-8">
                  <img
                    src={getCertificateImage(selected)}
                    alt={selected.title || selected.name}
                    width="1100"
                    height="825"
                    decoding="async"
                    className="w-full h-auto object-contain rounded-xl"
                  />

                  <h3 className="font-serif text-3xl mt-6">
                    {selected.title || selected.name}
                  </h3>

                  <p className="text-sm text-[#65443D] mt-2">
                    {selected.issuer || selected.organization || ''}
                  </p>
                </div>
              </Motion.div>
            </Motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
/* ---------------- CONTACT ---------------- */

function Contact() {
  return (
    <section
      id="contact"
      className="bg-[#48231F] text-[#F8F0E6] px-6 md:px-16 py-28"
    >
      <div className="max-w-[1200px] mx-auto text-center">

        <p className="text-[10px] tracking-[0.35em] uppercase text-[#F0D8CC] mb-7">
          Have an idea?
        </p>

        <h2 className="font-serif text-5xl md:text-8xl leading-tight">
          Let's make<br />
          <span className="italic text-[#F0D8CC]">
            it beautiful.
          </span>
        </h2>

        <p className="text-sm text-[#F0D8CC] mt-8 max-w-lg mx-auto leading-7">
          Interested in collaborating or discussing a creative project?
          Let's connect and create something meaningful.
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-10">
          <a
            href={`tel:+91${PHONE}`}
            className="inline-block bg-[#F4EDE3] text-[#48231F] rounded-full px-9 py-4 text-[10px] tracking-[0.2em] uppercase hover:bg-[#D9B9B0] transition"
          >
            Call Me ↗
          </a>

          <a
            href={LINKEDIN}
            target="_blank"
            rel="noreferrer"
            className="inline-block border border-[#D9B9B0] text-[#F8F0E6] rounded-full px-9 py-4 text-[10px] tracking-[0.2em] uppercase hover:bg-[#F4EDE3] hover:text-[#48231F] transition"
          >
            LinkedIn ↗
          </a>
        </div>

        <a
          href={`tel:+91${PHONE}`}
          className="inline-block mt-8 text-sm tracking-widest text-[#F0D8CC] hover:text-white transition"
        >
          +91 82230 18413
        </a>
      </div>
    </section>
  );
}

/* ---------------- HOME PAGE ---------------- */

export function Home() {
  const [profile, setProfile] = useState(() => getCachedProfile());

  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);

  const [loading, setLoading] = useState(true);
  const [projectsError, setProjectsError] = useState(false);
  const [certificatesError, setCertificatesError] = useState(false);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const data = await api('/profile');

        if (active && data) {
          setProfile(data);
          saveProfileCache(data);
        }
      } catch (error) {
        console.error('Profile loading error:', error);
      }
    };

    const loadPortfolio = async () => {
      const results = await Promise.allSettled([
        api('/projects'),
        api('/certificates'),
      ]);

      if (!active) return;

      if (results[0].status === 'fulfilled') {
        const data = results[0].value;

        setProjects(
          Array.isArray(data)
            ? data
            : Array.isArray(data?.projects)
              ? data.projects
              : []
        );
      } else {
        console.error('Projects loading error:', results[0].reason);
        setProjectsError(true);
      }

      if (results[1].status === 'fulfilled') {
        const data = results[1].value;

        setCertificates(
          Array.isArray(data)
            ? data
            : Array.isArray(data?.certificates)
              ? data.certificates
              : []
        );
      } else {
        console.error('Certificates loading error:', results[1].reason);
        setCertificatesError(true);
      }

      setLoading(false);
    };

    loadProfile();
    loadPortfolio();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="bg-[#F4EDE3] text-[#482B25] min-h-screen">
      <Navbar />

      <Hero profile={profile} />

      <About profile={profile} />

      <Categories
        projects={projects}
        loading={loading}
        error={projectsError}
      />

      <Projects
        projects={projects}
        loading={loading}
        error={projectsError}
      />

      <Certificates
        certificates={certificates}
        loading={loading}
        error={certificatesError}
      />

      <Contact />

      <Footer />
    </main>
  );
}

/* ---------------- CATEGORY PAGE ---------------- */

export function Category() {
  const { slug } = useParams();

  const [projects, setProjects] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const category = CATS.find((cat) => cat.slug === slug);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(false);

    api(`/projects?category=${encodeURIComponent(slug)}`)
      .then((data) => {
        if (!active) return;

        setProjects(
          Array.isArray(data)
            ? data
            : Array.isArray(data?.projects)
              ? data.projects
              : []
        );
      })
      .catch((error) => {
        console.error('Category projects loading error:', error);

        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <main className="min-h-screen bg-[#F4EDE3] text-[#482B25]">
      <Navbar />

      <section className="pt-40 px-6 md:px-16 pb-24">
        <div className="max-w-[1450px] mx-auto">

          <Link
            to="/"
            className="text-[10px] uppercase tracking-[0.2em] text-[#65443D]"
          >
            ← Back to Home
          </Link>

          <div className="mt-12 mb-16">
            <Eyebrow>Explore the collection</Eyebrow>

            <h1 className="font-serif text-5xl md:text-8xl">
              {category?.name || 'Creative Works'}
            </h1>

            <p className="text-sm text-[#65443D] mt-5 max-w-xl leading-7">
              {category?.note}
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="aspect-[4/5] bg-[#EAE0D5] rounded-[18px]" />

                  <div className="h-5 bg-[#EAE0D5] rounded mt-4 w-3/4" />

                  <div className="h-3 bg-[#EAE0D5] rounded mt-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-[#EAE0D5] rounded-[25px] py-24 text-center">
              <h2 className="font-serif text-4xl">
                Unable to load projects
              </h2>

              <p className="text-sm text-[#65443D] mt-4">
                Please refresh the page and try again.
              </p>
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-[#EAE0D5] rounded-[25px] py-24 text-center">
              <h2 className="font-serif text-4xl">
                Coming Soon
              </h2>

              <p className="text-sm text-[#65443D] mt-4">
                New creative works are coming soon.
              </p>
            </div>
          ) : (
            <div className="columns-2 md:columns-3 gap-6 space-y-6">
              {projects.map((project) => {
                const originalImage =
                  project.images?.[0] ||
                  project.image ||
                  project.thumbnail ||
                  project.file;

                const originalUrl =
                  typeof originalImage === 'string'
                    ? originalImage
                    : originalImage?.url || '';

                const image = getResponsiveImage(
                  originalUrl,
                  [320, 480, 640, 800, 1200]
                );

                return (
                  <button
                    key={project._id}
                    onClick={() => setSelected(project)}
                    className="text-left break-inside-avoid block w-full group"
                  >
                    <div className="rounded-[18px] overflow-hidden bg-[#EAE0D5]">
                      {image.src && (
                        <img
                          src={image.src}
                          srcSet={image.srcSet}
                          sizes="(max-width: 768px) 50vw, 33vw"
                          alt={project.title}
                          width="900"
                          height="1100"
                          loading="lazy"
                          decoding="async"
                          className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                    </div>

                    <h3 className="font-serif text-2xl mt-4">
                      {project.title}
                    </h3>

                    <p className="text-xs text-[#65443D] mt-2">
                      {project.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-4"
          >
            <Motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-[#F4EDE3] rounded-[20px] max-w-5xl w-full max-h-[90vh] overflow-y-auto p-5"
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute top-3 right-5 text-3xl text-[#48231F]"
                aria-label="Close project preview"
              >
                ×
              </button>

              <h2 className="font-serif text-3xl mt-8 mb-6">
                {selected.title}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {(selected.images?.length
                  ? selected.images
                  : [selected.image]
                ).map((image, index) => {
                  const src =
                    typeof image === 'string'
                      ? image
                      : image?.url;

                  const responsiveImage = getResponsiveImage(
                    src,
                    [320, 480, 640, 800, 1200]
                  );

                  return src ? (
                    <img
                      key={index}
                      src={responsiveImage.src}
                      srcSet={responsiveImage.srcSet}
                      sizes="(max-width: 640px) 100vw, 50vw"
                      alt={selected.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto object-contain rounded-xl"
                    />
                  ) : null;
                })}
              </div>

              {selected.description && (
                <p className="text-sm text-[#65443D] mt-6">
                  {selected.description}
                </p>
              )}
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </main>
  );
}