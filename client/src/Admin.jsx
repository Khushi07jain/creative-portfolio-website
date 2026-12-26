import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATS, api, catName } from './lib';

const blank = {
  title: '',
  description: '',
  category: CATS[0].slug,
  published: false
};

const blankCertificate = {
  title: '',
  issuer: 'JUNO',
  date: '',
  published: true
};

const allowedTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif'
];

export default function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem('t') || '');

  const [list, setList] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [profile, setProfile] = useState(null);

  // Hero background photo
  const [heroFile, setHeroFile] = useState(null);
  const [heroPreview, setHeroPreview] = useState('');
  const [heroMsg, setHeroMsg] = useState('');

  // Main profile photo
  const [profileFile, setProfileFile] = useState(null);
  const [profilePreview, setProfilePreview] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  // Three Behind the Design photos
  const [aboutFiles, setAboutFiles] = useState({});
  const [aboutPreviews, setAboutPreviews] = useState({});
  const [aboutMsgs, setAboutMsgs] = useState({});

  const [form, setForm] = useState(blank);
  const [certificateForm, setCertificateForm] = useState(blankCertificate);

  const [editing, setEditing] = useState(null);
  const [files, setFiles] = useState([]);
  const [certificateFile, setCertificateFile] = useState(null);
  const [remove, setRemove] = useState([]);

  const [msg, setMsg] = useState('');
  const [certificateMsg, setCertificateMsg] = useState('');

  const call = (p, o) => api(p, o, token);

  // =====================================
  // LOAD DASHBOARD DATA
  // =====================================

  const load = async () => {
    try {
      const [projects, certs, profileData] = await Promise.all([
        call('/admin/projects'),
        call('/admin/certificates'),
        call('/admin/profile')
      ]);

      setList(projects);
      setCertificates(certs);
      setProfile(profileData);

      setHeroPreview(profileData?.heroImage?.url || '');
      setProfilePreview(profileData?.image?.url || '');

      setAboutPreviews({
        aboutImage1: profileData?.aboutImage1?.url || '',
        aboutImage2: profileData?.aboutImage2?.url || '',
        aboutImage3: profileData?.aboutImage3?.url || ''
      });

    } catch (err) {
      if (
        err.message?.toLowerCase().includes('sign in') ||
        err.message?.includes('401')
      ) {
        sessionStorage.removeItem('t');
        setToken('');
      } else {
        setMsg(err.message || 'Could not load dashboard data.');
      }
    }
  };

  useEffect(() => {
    if (token) load();
  }, [token]);

  // =====================================
  // LOGIN
  // =====================================

  const login = async (e) => {
    e.preventDefault();

    const f = new FormData(e.target);

    try {
      const result = await api('/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: f.get('email'),
          password: f.get('password')
        })
      });

      sessionStorage.setItem('t', result.token);
      setToken(result.token);
      setMsg('');

    } catch (err) {
      setMsg(err.message);
    }
  };

  // =====================================
  // IMAGE VALIDATION
  // =====================================

  const validateImage = (file) => {
    if (!allowedTypes.includes(file.type)) {
      return 'Please select JPG, PNG, WEBP or GIF.';
    }

    if (file.size > 12 * 1024 * 1024) {
      return 'Image must be smaller than 12 MB.';
    }

    return '';
  };

  // =====================================
  // HERO BACKGROUND PHOTO
  // =====================================

  const selectHeroPhoto = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const error = validateImage(file);

    if (error) {
      setHeroMsg(error);
      e.target.value = '';
      return;
    }

    setHeroFile(file);
    setHeroPreview(URL.createObjectURL(file));
    setHeroMsg('');
  };

  const uploadHeroPhoto = async (e) => {
    e.preventDefault();

    if (!heroFile) {
      setHeroMsg('Please select a background photo first.');
      return;
    }

    const fd = new FormData();
    fd.append('heroImage', heroFile);

    setHeroMsg('Uploading background photo...');

    try {
      const result = await call('/admin/profile', {
        method: 'PUT',
        body: fd
      });

      setProfile(result);
      setHeroPreview(result.heroImage?.url || '');
      setHeroFile(null);

      const input = document.getElementById('hero-image-input');
      if (input) input.value = '';

      setHeroMsg('Hero background updated successfully!');

    } catch (err) {
      setHeroMsg(err.message || 'Background upload failed.');
    }
  };

  // =====================================
  // MAIN PROFILE PHOTO
  // =====================================

  const selectProfilePhoto = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const error = validateImage(file);

    if (error) {
      setProfileMsg(error);
      e.target.value = '';
      return;
    }

    setProfileFile(file);
    setProfilePreview(URL.createObjectURL(file));
    setProfileMsg('');
  };

  const uploadProfilePhoto = async (e) => {
    e.preventDefault();

    if (!profileFile) {
      setProfileMsg('Please select a photo first.');
      return;
    }

    const fd = new FormData();
    fd.append('image', profileFile);

    setProfileMsg('Uploading photo...');

    try {
      const result = await call('/admin/profile', {
        method: 'PUT',
        body: fd
      });

      setProfile(result);
      setProfilePreview(result.image?.url || '');
      setProfileFile(null);

      const input = document.getElementById('profile-image-input');
      if (input) input.value = '';

      setProfileMsg('Profile photo uploaded successfully!');

    } catch (err) {
      setProfileMsg(err.message || 'Photo upload failed.');
    }
  };

  // =====================================
  // BEHIND THE DESIGN PHOTOS
  // =====================================

  const selectAboutPhoto = (e, field) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const error = validateImage(file);

    if (error) {
      setAboutMsgs(prev => ({
        ...prev,
        [field]: error
      }));

      e.target.value = '';
      return;
    }

    setAboutFiles(prev => ({
      ...prev,
      [field]: file
    }));

    setAboutPreviews(prev => ({
      ...prev,
      [field]: URL.createObjectURL(file)
    }));

    setAboutMsgs(prev => ({
      ...prev,
      [field]: ''
    }));
  };

  const uploadAboutPhoto = async (field) => {
    const file = aboutFiles[field];

    if (!file) {
      setAboutMsgs(prev => ({
        ...prev,
        [field]: 'Please select a photo first.'
      }));
      return;
    }

    const fd = new FormData();
    fd.append(field, file);

    setAboutMsgs(prev => ({
      ...prev,
      [field]: 'Uploading photo...'
    }));

    try {
      const result = await call('/admin/profile', {
        method: 'PUT',
        body: fd
      });

      setProfile(result);

      setAboutPreviews(prev => ({
        ...prev,
        [field]: result[field]?.url || ''
      }));

      setAboutFiles(prev => ({
        ...prev,
        [field]: null
      }));

      const input = document.getElementById(`${field}-input`);
      if (input) input.value = '';

      setAboutMsgs(prev => ({
        ...prev,
        [field]: 'Photo updated successfully!'
      }));

    } catch (err) {
      setAboutMsgs(prev => ({
        ...prev,
        [field]: err.message || 'Upload failed.'
      }));
    }
  };

  // =====================================
  // PROJECT FUNCTIONS
  // =====================================

  const reset = () => {
    setForm(blank);
    setEditing(null);
    setFiles([]);
    setRemove([]);
  };

  const save = async (e) => {
    e.preventDefault();

    const fd = new FormData();

    Object.entries(form).forEach(([k, v]) => {
      fd.append(k, v);
    });

    files.forEach((f) => fd.append('images', f));

    if (editing) {
      fd.append('removeImages', JSON.stringify(remove));
    }

    setMsg('Saving project...');

    try {
      await call(
        editing
          ? `/admin/projects/${editing._id}`
          : '/admin/projects',
        {
          method: editing ? 'PUT' : 'POST',
          body: fd
        }
      );

      setMsg('Project saved.');

      reset();
      await load();

    } catch (err) {
      setMsg(err.message);
    }
  };

  const toggle = async (p) => {
    const fd = new FormData();
    fd.append('published', !p.published);

    try {
      await call(`/admin/projects/${p._id}`, {
        method: 'PUT',
        body: fd
      });

      await load();

    } catch (err) {
      setMsg(err.message);
    }
  };

  const del = async (p) => {
    if (
      confirm(
        `Delete "${p.title}" and its images? This cannot be undone.`
      )
    ) {
      try {
        await call(`/admin/projects/${p._id}`, {
          method: 'DELETE'
        });

        await load();

      } catch (err) {
        setMsg(err.message);
      }
    }
  };

  const edit = (p) => {
    setEditing(p);

    setForm({
      title: p.title,
      description: p.description,
      category: p.category,
      published: p.published
    });

    setFiles([]);
    setRemove([]);

    window.scrollTo(0, 0);
  };

  // =====================================
  // CERTIFICATE FUNCTIONS
  // =====================================

  const addCertificate = async (e) => {
    e.preventDefault();

    if (!certificateFile) {
      setCertificateMsg('Please choose a certificate image first.');
      return;
    }

    const fd = new FormData();

    Object.entries(certificateForm).forEach(([key, value]) => {
      fd.append(key, value);
    });

    fd.append('image', certificateFile);

    setCertificateMsg('Uploading certificate...');

    try {
      await call('/admin/certificates', {
        method: 'POST',
        body: fd
      });

      setCertificateMsg('Certificate uploaded successfully.');

      setCertificateForm(blankCertificate);
      setCertificateFile(null);

      const input = document.getElementById('certificate-image-input');
      if (input) input.value = '';

      await load();

    } catch (err) {
      setCertificateMsg(err.message);
    }
  };

  const deleteCertificate = async (certificate) => {
    if (
      confirm(
        `Delete certificate "${certificate.title}"? This cannot be undone.`
      )
    ) {
      try {
        await call(`/admin/certificates/${certificate._id}`, {
          method: 'DELETE'
        });

        setCertificateMsg('Certificate deleted.');

        await load();

      } catch (err) {
        setCertificateMsg(err.message);
      }
    }
  };

  // =====================================
  // LOGIN SCREEN
  // =====================================

  if (!token) {
    return (
      <main className="min-h-screen grid place-items-center px-6">
        <form
          onSubmit={login}
          className="w-full max-w-sm space-y-8"
        >
          <h1 className="text-4xl">
            Studio login
          </h1>

          <input
            name="email"
            type="email"
            placeholder="Email"
            className="field"
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            className="field"
            required
          />

          {msg && (
            <p className="text-sm text-choc">
              {msg}
            </p>
          )}

          <button className="bg-choc text-cream px-8 py-3 hover:bg-espresso transition-colors">
            Sign in
          </button>
        </form>
      </main>
    );
  }

  // =====================================
  // DASHBOARD
  // =====================================

  return (
    <main className="max-w-6xl mx-auto px-6 py-12">

      {/* HEADER */}

      <div className="flex justify-between items-baseline mb-12 flex-wrap gap-4">
        <h1 className="text-4xl">
          Dashboard
        </h1>

        <div className="flex gap-6 text-sm">
          <Link to="/" className="link">
            View site
          </Link>

          <button
            className="link"
            onClick={() => {
              sessionStorage.removeItem('t');
              setToken('');
            }}
          >
            Sign out
          </button>
        </div>
      </div>

      {/* =====================================
          HERO BACKGROUND PHOTO
      ===================================== */}

      <section className="mb-20 border-b border-taupe pb-16">
        <h2 className="text-3xl mb-3">
          Homepage Background Image
        </h2>

        <p className="text-sm text-choc mb-8">
          Change the background behind Welcome to My Creative World whenever you want.
        </p>

        <form
          onSubmit={uploadHeroPhoto}
          className="grid md:grid-cols-[1fr_1fr] gap-10 items-center"
        >
          <div className="aspect-video bg-beige overflow-hidden">
            {heroPreview ? (
              <img
                src={heroPreview}
                alt="Homepage hero background"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full grid place-items-center text-choc">
                No background image uploaded
              </div>
            )}
          </div>

          <div className="space-y-5">
            <h3 className="serif text-2xl">
              Hero Background
            </h3>

            <p className="text-sm text-choc">
              Recommended: High-quality landscape image.
              JPG, PNG, WEBP or GIF. Maximum size 12 MB.
            </p>

            <label className="block cursor-pointer border border-dashed border-choc bg-beige/50 hover:bg-beige transition-colors text-center py-8 px-4">
              <span className="serif text-2xl block">
                + Choose background image
              </span>

              <span className="text-xs text-choc">
                Select an image from your computer
              </span>

              <input
                id="hero-image-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={selectHeroPhoto}
              />
            </label>

            {heroFile && (
              <p className="text-sm text-choc">
                Selected: {heroFile.name}
              </p>
            )}

            {heroMsg && (
              <p className="text-sm text-choc">
                {heroMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={!heroFile}
              className="bg-choc text-cream px-7 py-3 hover:bg-espresso transition-colors disabled:opacity-40"
            >
              Upload & Save Background
            </button>

            {profile?.heroImage?.url && !heroFile && (
              <p className="text-xs text-choc">
                ✓ Background saved on Cloudinary.
              </p>
            )}
          </div>
        </form>
      </section>

      {/* =====================================
          PROFILE PHOTO SECTION
      ===================================== */}

      <section className="mb-20 border-b border-taupe pb-16">
        <h2 className="text-3xl mb-3">
          Profile Photo
        </h2>

        <p className="text-sm text-choc mb-8">
          Manage Mehak Jain's permanent profile photograph.
        </p>

        <form
          onSubmit={uploadProfilePhoto}
          className="grid md:grid-cols-[260px_1fr] gap-10 items-center"
        >
          <div className="aspect-[4/5] max-w-[260px] w-full bg-beige overflow-hidden">
            {profilePreview ? (
              <img
                src={profilePreview}
                alt="Mehak Jain"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full grid place-items-center text-choc">
                <span className="serif text-5xl">
                  MJ
                </span>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <h3 className="serif text-2xl">
              Mehak Jain
            </h3>

            <p className="text-sm text-choc">
              Upload a high-quality portrait photograph.
              JPG, PNG, WEBP or GIF. Maximum size 12 MB.
            </p>

            <label className="block cursor-pointer border border-dashed border-choc bg-beige/50 hover:bg-beige transition-colors text-center py-8 px-4">
              <span className="serif text-2xl block">
                + Choose profile photo
              </span>

              <span className="text-xs text-choc">
                Select an image from your computer
              </span>

              <input
                id="profile-image-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={selectProfilePhoto}
              />
            </label>

            {profileFile && (
              <p className="text-sm text-choc">
                Selected: {profileFile.name}
              </p>
            )}

            {profileMsg && (
              <p className="text-sm text-choc">
                {profileMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={!profileFile}
              className="bg-choc text-cream px-7 py-3 hover:bg-espresso transition-colors disabled:opacity-40"
            >
              Upload & Save Photo
            </button>

            {profile?.image?.url && !profileFile && (
              <p className="text-xs text-choc">
                ✓ A profile photo is saved on Cloudinary.
              </p>
            )}
          </div>
        </form>
      </section>

      {/* =====================================
          BEHIND THE DESIGN PHOTOS
      ===================================== */}

      <section className="mb-20 border-b border-taupe pb-16">
        <h2 className="text-3xl mb-3">
          Behind the Design Photos
        </h2>

        <p className="text-sm text-choc mb-8">
          Manage the three oval photographs displayed above
          the Behind the Design heading.
        </p>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { field: 'aboutImage1', label: 'Oval Photo 1' },
            { field: 'aboutImage2', label: 'Oval Photo 2' },
            { field: 'aboutImage3', label: 'Oval Photo 3' }
          ].map(({ field, label }) => {
            const preview =
              aboutPreviews[field] ||
              profile?.[field]?.url ||
              '';

            return (
              <div key={field} className="space-y-4">
                <h3 className="serif text-xl text-center">
                  {label}
                </h3>

                <div className="aspect-[4/5] max-w-[220px] rounded-full overflow-hidden bg-beige mx-auto">
                  {preview ? (
                    <img
                      src={preview}
                      alt={label}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-choc">
                      <span className="serif text-3xl">
                        MJ
                      </span>
                    </div>
                  )}
                </div>

                <label className="block cursor-pointer border border-dashed border-choc bg-beige/50 hover:bg-beige transition-colors text-center py-6 px-3">
                  <span className="serif text-xl block">
                    + Choose photo
                  </span>

                  <span className="text-xs text-choc">
                    JPG, PNG, WEBP or GIF · Max 12 MB
                  </span>

                  <input
                    id={`${field}-input`}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => selectAboutPhoto(e, field)}
                  />
                </label>

                {aboutFiles[field] && (
                  <p className="text-xs text-choc break-all">
                    Selected: {aboutFiles[field].name}
                  </p>
                )}

                {aboutMsgs[field] && (
                  <p className="text-sm text-choc">
                    {aboutMsgs[field]}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => uploadAboutPhoto(field)}
                  disabled={!aboutFiles[field]}
                  className="w-full bg-choc text-cream px-5 py-3 hover:bg-espresso transition-colors disabled:opacity-40"
                >
                  Upload & Save
                </button>

                {profile?.[field]?.url && !aboutFiles[field] && (
                  <p className="text-xs text-choc text-center">
                    ✓ Photo saved on Cloudinary
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================
          PROJECTS SECTION
      ===================================== */}

      <section className="mb-20">
        <h2 className="text-3xl mb-8">
          Projects
        </h2>

        <div className="grid lg:grid-cols-[380px_1fr] gap-16">
          <form
            onSubmit={save}
            className="space-y-6 self-start"
          >
            <h3 className="text-2xl">
              {editing ? 'Edit project' : 'New project'}
            </h3>

            <input
              className="field"
              placeholder="Project title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              required
            />

            <select
              className="field"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            >
              {CATS.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>

            <textarea
              className="field"
              rows={4}
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />

            {editing && editing.images?.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {editing.images.map((i) => (
                  <button
                    type="button"
                    key={i.publicId}
                    onClick={() =>
                      setRemove((r) =>
                        r.includes(i.publicId)
                          ? r.filter((x) => x !== i.publicId)
                          : [...r, i.publicId]
                      )
                    }
                    className={`relative aspect-square ${
                      remove.includes(i.publicId) ? 'opacity-30' : ''
                    }`}
                    title="Click to remove or keep"
                  >
                    <img
                      src={i.url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <label className="block cursor-pointer border border-dashed border-choc bg-beige/50 hover:bg-beige transition-colors text-center py-10">
              <span className="serif text-2xl block">
                + Add photos
              </span>

              <span className="text-xs text-choc">
                Tap here to choose one or many images
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                className="hidden"
                onChange={(e) =>
                  setFiles((f) => [
                    ...f,
                    ...Array.from(e.target.files || [])
                  ])
                }
              />
            </label>

            {files.length > 0 && (
              <div>
                <div className="grid grid-cols-4 gap-2">
                  {files.map((f, i) => (
                    <img
                      key={`${f.name}-${i}`}
                      src={URL.createObjectURL(f)}
                      alt=""
                      className="aspect-square object-cover w-full"
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setFiles([])}
                  className="link text-xs mt-2"
                >
                  Clear photos
                </button>
              </div>
            )}

            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) =>
                  setForm({
                    ...form,
                    published: e.target.checked
                  })
                }
              />
              Publish to the website
            </label>

            {msg && (
              <p className="text-sm text-choc">
                {msg}
              </p>
            )}

            <div className="flex gap-3">
              <button className="bg-choc text-cream px-6 py-3 hover:bg-espresso transition-colors">
                {editing ? 'Save changes' : 'Upload project'}
              </button>

              {editing && (
                <button
                  type="button"
                  onClick={reset}
                  className="px-6 py-3 border border-taupe"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* ALL PROJECTS */}

          <div>
            <h3 className="text-2xl mb-6">
              All projects ({list.length})
            </h3>

            {list.length === 0 && (
              <p className="text-choc">
                No projects yet. Upload your first one.
              </p>
            )}

            {list.map((p) => (
              <div
                key={p._id}
                className="flex items-center gap-4 border-t border-taupe py-4 flex-wrap"
              >
                <div className="w-16 h-16 bg-beige shrink-0">
                  {p.images?.[0] && (
                    <img
                      src={p.images[0].url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="serif text-xl truncate">
                    {p.title}
                  </p>

                  <p className="text-xs text-choc">
                    {catName(p.category)} · {p.images?.length || 0} image(s) · {p.published ? 'Published' : 'Draft'}
                  </p>
                </div>

                <div className="flex gap-4 text-sm flex-wrap">
                  <button
                    className="link"
                    onClick={() => toggle(p)}
                  >
                    {p.published ? 'Unpublish' : 'Publish'}
                  </button>

                  <button
                    className="link"
                    onClick={() => edit(p)}
                  >
                    Edit
                  </button>

                  <button
                    className="link"
                    onClick={() => del(p)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================
          CERTIFICATES SECTION
      ===================================== */}

      <section className="border-t border-taupe pt-12">
        <h2 className="text-3xl mb-8">
          Certificates
        </h2>

        <div className="grid lg:grid-cols-[380px_1fr] gap-16">
          <form
            onSubmit={addCertificate}
            className="space-y-5 self-start"
          >
            <h3 className="text-2xl">
              Add certificate
            </h3>

            <input
              className="field"
              placeholder="Certificate title"
              value={certificateForm.title}
              onChange={(e) =>
                setCertificateForm({
                  ...certificateForm,
                  title: e.target.value
                })
              }
              required
            />

            <input
              className="field"
              placeholder="Issuing organization"
              value={certificateForm.issuer}
              onChange={(e) =>
                setCertificateForm({
                  ...certificateForm,
                  issuer: e.target.value
                })
              }
            />

            <input
              className="field"
              type="date"
              aria-label="Completion date"
              value={certificateForm.date}
              onChange={(e) =>
                setCertificateForm({
                  ...certificateForm,
                  date: e.target.value
                })
              }
            />

            <label className="block cursor-pointer border border-dashed border-choc bg-beige/50 hover:bg-beige transition-colors text-center py-8 px-4">
              <span className="serif text-2xl block">
                + Choose certificate image
              </span>

              <span className="text-xs text-choc">
                JPG, PNG, WEBP or GIF · Max 12 MB
              </span>

              <input
                id="certificate-image-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) =>
                  setCertificateFile(e.target.files?.[0] || null)
                }
              />
            </label>

            {certificateFile && (
              <p className="text-sm text-choc">
                Selected: {certificateFile.name}
              </p>
            )}

            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={certificateForm.published}
                onChange={(e) =>
                  setCertificateForm({
                    ...certificateForm,
                    published: e.target.checked
                  })
                }
              />
              Show on public website
            </label>

            {certificateMsg && (
              <p className="text-sm text-choc">
                {certificateMsg}
              </p>
            )}

            <button className="bg-choc text-cream px-6 py-3 hover:bg-espresso transition-colors">
              Upload certificate
            </button>
          </form>

          {/* ALL CERTIFICATES */}

          <div>
            <h3 className="text-2xl mb-6">
              All certificates ({certificates.length})
            </h3>

            {certificates.length === 0 && (
              <p className="text-choc">
                No certificates uploaded yet.
              </p>
            )}

            <div className="grid sm:grid-cols-2 gap-6">
              {certificates.map((c) => (
                <article
                  key={c._id}
                  className="border-t border-taupe pt-4"
                >
                  <a
                    href={c.image?.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block bg-beige"
                  >
                    <img
                      src={c.image?.url}
                      alt={c.title}
                      className="w-full aspect-[4/3] object-contain"
                    />
                  </a>

                  <h4 className="serif text-xl mt-3">
                    {c.title}
                  </h4>

                  <p className="text-xs text-choc">
                    {c.issuer} {c.date ? `· ${c.date}` : ''} · {c.published ? 'Published' : 'Draft'}
                  </p>

                  <button
                    type="button"
                    className="link text-sm mt-3"
                    onClick={() => deleteCertificate(c)}
                  >
                    Delete certificate
                  </button>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}