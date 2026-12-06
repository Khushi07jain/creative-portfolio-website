import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATS, api, catName } from './lib';

const blank = { title: '', description: '', category: CATS[0].slug, published: false };
const blankCertificate = { title: '', issuer: 'JUNO', date: '', published: true };

export default function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem('t') || '');
  const [list, setList] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [form, setForm] = useState(blank);
  const [certificateForm, setCertificateForm] = useState(blankCertificate);
  const [editing, setEditing] = useState(null);
  const [files, setFiles] = useState([]);
  const [certificateFile, setCertificateFile] = useState(null);
  const [remove, setRemove] = useState([]);
  const [msg, setMsg] = useState('');
  const [certificateMsg, setCertificateMsg] = useState('');
  const call = (p, o) => api(p, o, token);

  const load = async () => {
    try {
      const [projects, certs] = await Promise.all([
        call('/admin/projects'),
        call('/admin/certificates')
      ]);
      setList(projects);
      setCertificates(certs);
    } catch (err) {
      if (err.message?.toLowerCase().includes('sign in') || err.message?.includes('401')) {
        sessionStorage.removeItem('t');
        setToken('');
      } else {
        setMsg(err.message || 'Could not load dashboard data.');
      }
    }
  };

  useEffect(() => { if (token) load(); }, [token]);

  const login = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      const result = await api('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: f.get('email'), password: f.get('password') })
      });
      sessionStorage.setItem('t', result.token);
      setToken(result.token);
      setMsg('');
    } catch (err) { setMsg(err.message); }
  };

  const reset = () => { setForm(blank); setEditing(null); setFiles([]); setRemove([]); };

  const save = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    files.forEach((f) => fd.append('images', f));
    if (editing) fd.append('removeImages', JSON.stringify(remove));
    setMsg('Saving project…');
    try {
      await call(editing ? `/admin/projects/${editing._id}` : '/admin/projects', {
        method: editing ? 'PUT' : 'POST', body: fd
      });
      setMsg('Project saved.');
      reset();
      await load();
    } catch (err) { setMsg(err.message); }
  };

  const toggle = async (p) => {
    const fd = new FormData();
    fd.append('published', !p.published);
    await call(`/admin/projects/${p._id}`, { method: 'PUT', body: fd });
    load();
  };

  const del = async (p) => {
    if (confirm(`Delete "${p.title}" and its images? This cannot be undone.`)) {
      await call(`/admin/projects/${p._id}`, { method: 'DELETE' });
      load();
    }
  };

  const edit = (p) => {
    setEditing(p);
    setForm({ title: p.title, description: p.description, category: p.category, published: p.published });
    setFiles([]);
    setRemove([]);
    window.scrollTo(0, 0);
  };

  const addCertificate = async (e) => {
    e.preventDefault();
    if (!certificateFile) {
      setCertificateMsg('Please choose a certificate image first.');
      return;
    }
    const fd = new FormData();
    Object.entries(certificateForm).forEach(([key, value]) => fd.append(key, value));
    fd.append('image', certificateFile);
    setCertificateMsg('Uploading certificate…');
    try {
      await call('/admin/certificates', { method: 'POST', body: fd });
      setCertificateMsg('Certificate uploaded successfully.');
      setCertificateForm(blankCertificate);
      setCertificateFile(null);
      const input = document.getElementById('certificate-image-input');
      if (input) input.value = '';
      await load();
    } catch (err) { setCertificateMsg(err.message); }
  };

  const deleteCertificate = async (certificate) => {
    if (confirm(`Delete certificate "${certificate.title}"? This cannot be undone.`)) {
      try {
        await call(`/admin/certificates/${certificate._id}`, { method: 'DELETE' });
        setCertificateMsg('Certificate deleted.');
        await load();
      } catch (err) { setCertificateMsg(err.message); }
    }
  };

  if (!token) return (
    <main className="min-h-screen grid place-items-center px-6">
      <form onSubmit={login} className="w-full max-w-sm space-y-8">
        <h1 className="text-4xl">Studio login</h1>
        <input name="email" type="email" placeholder="Email" className="field" required />
        <input name="password" type="password" placeholder="Password" className="field" required />
        {msg && <p className="text-sm text-choc">{msg}</p>}
        <button className="bg-choc text-cream px-8 py-3 hover:bg-espresso transition-colors">Sign in</button>
      </form>
    </main>
  );

  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex justify-between items-baseline mb-12">
        <h1 className="text-4xl">Dashboard</h1>
        <div className="flex gap-6 text-sm">
          <Link to="/" className="link">View site</Link>
          <button className="link" onClick={() => { sessionStorage.removeItem('t'); setToken(''); }}>Sign out</button>
        </div>
      </div>

      <section className="mb-20">
        <h2 className="text-3xl mb-8">Projects</h2>
        <div className="grid lg:grid-cols-[380px_1fr] gap-16">
          <form onSubmit={save} className="space-y-6 self-start">
            <h3 className="text-2xl">{editing ? 'Edit project' : 'New project'}</h3>
            <input className="field" placeholder="Project title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <select className="field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
            <textarea className="field" rows={4} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />

            {editing && editing.images?.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {editing.images.map((i) => (
                  <button type="button" key={i.publicId} onClick={() => setRemove((r) => r.includes(i.publicId) ? r.filter((x) => x !== i.publicId) : [...r, i.publicId])} className={`relative aspect-square ${remove.includes(i.publicId) ? 'opacity-30' : ''}`} title="Click to remove or keep">
                    <img src={i.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <label className="block cursor-pointer border border-dashed border-choc bg-beige/50 hover:bg-beige transition-colors text-center py-10">
              <span className="serif text-2xl block">+ Add photos</span>
              <span className="text-xs text-choc">Tap here to choose one or many images</span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple className="hidden" onChange={(e) => setFiles((f) => [...f, ...Array.from(e.target.files || [])])} />
            </label>

            {files.length > 0 && (
              <div>
                <div className="grid grid-cols-4 gap-2">{files.map((f, i) => <img key={`${f.name}-${i}`} src={URL.createObjectURL(f)} alt="" className="aspect-square object-cover w-full" />)}</div>
                <button type="button" onClick={() => setFiles([])} className="link text-xs mt-2">Clear photos</button>
              </div>
            )}

            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
              Publish to the website
            </label>

            {msg && <p className="text-sm text-choc">{msg}</p>}

            <div className="flex gap-3">
              <button className="bg-choc text-cream px-6 py-3 hover:bg-espresso transition-colors">{editing ? 'Save changes' : 'Upload project'}</button>
              {editing && <button type="button" onClick={reset} className="px-6 py-3 border border-taupe">Cancel</button>}
            </div>
          </form>

          <div>
            <h3 className="text-2xl mb-6">All projects ({list.length})</h3>
            {list.length === 0 && <p className="text-choc">No projects yet. Upload your first one.</p>}
            {list.map((p) => (
              <div key={p._id} className="flex items-center gap-4 border-t border-taupe py-4">
                <div className="w-16 h-16 bg-beige shrink-0">
                  {p.images?.[0] && <img src={p.images[0].url} alt="" className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="serif text-xl truncate">{p.title}</p>
                  <p className="text-xs text-choc">{catName(p.category)} · {p.images?.length || 0} image(s) · {p.published ? 'Published' : 'Draft'}</p>
                </div>
                <div className="flex gap-4 text-sm flex-wrap">
                  <button className="link" onClick={() => toggle(p)}>{p.published ? 'Unpublish' : 'Publish'}</button>
                  <button className="link" onClick={() => edit(p)}>Edit</button>
                  <button className="link" onClick={() => del(p)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-taupe pt-12">
        <h2 className="text-3xl mb-8">Certificates</h2>
        <div className="grid lg:grid-cols-[380px_1fr] gap-16">
          <form onSubmit={addCertificate} className="space-y-5 self-start">
            <h3 className="text-2xl">Add certificate</h3>
            <input className="field" placeholder="Certificate title" value={certificateForm.title} onChange={(e) => setCertificateForm({ ...certificateForm, title: e.target.value })} required />
            <input className="field" placeholder="Issuing organization" value={certificateForm.issuer} onChange={(e) => setCertificateForm({ ...certificateForm, issuer: e.target.value })} />
            <input className="field" type="date" aria-label="Completion date" value={certificateForm.date} onChange={(e) => setCertificateForm({ ...certificateForm, date: e.target.value })} />

            <label className="block cursor-pointer border border-dashed border-choc bg-beige/50 hover:bg-beige transition-colors text-center py-8 px-4">
              <span className="serif text-2xl block">+ Choose certificate image</span>
              <span className="text-xs text-choc">JPG, PNG, WEBP or GIF · Max 12 MB</span>
              <input id="certificate-image-input" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => setCertificateFile(e.target.files?.[0] || null)} />
            </label>

            {certificateFile && <p className="text-sm text-choc">Selected: {certificateFile.name}</p>}

            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" checked={certificateForm.published} onChange={(e) => setCertificateForm({ ...certificateForm, published: e.target.checked })} />
              Show on public website
            </label>

            {certificateMsg && <p className="text-sm text-choc">{certificateMsg}</p>}

            <button className="bg-choc text-cream px-6 py-3 hover:bg-espresso transition-colors">Upload certificate</button>
          </form>

          <div>
            <h3 className="text-2xl mb-6">All certificates ({certificates.length})</h3>
            {certificates.length === 0 && <p className="text-choc">No certificates uploaded yet.</p>}
            <div className="grid sm:grid-cols-2 gap-6">
              {certificates.map((c) => (
                <article key={c._id} className="border-t border-taupe pt-4">
                  <a href={c.image?.url} target="_blank" rel="noreferrer" className="block bg-beige">
                    <img src={c.image?.url} alt={c.title} className="w-full aspect-[4/3] object-contain" />
                  </a>
                  <h4 className="serif text-xl mt-3">{c.title}</h4>
                  <p className="text-xs text-choc">{c.issuer} {c.date ? `· ${c.date}` : ''} · {c.published ? 'Published' : 'Draft'}</p>
                  <button type="button" className="link text-sm mt-3" onClick={() => deleteCertificate(c)}>Delete certificate</button>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}