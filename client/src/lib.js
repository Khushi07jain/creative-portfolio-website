export const CATS = [
  {
    slug: 'food-menu',
    name: 'Food & Menu',
    note: 'Creative menus, cafe designs and delicious food campaigns.'
  },
  {
    slug: 'festival-creatives',
    name: 'Festival Creatives',
    note: 'Festive posters and visual celebrations for every occasion.'
  },
  {
    slug: 'fashion-footwear',
    name: 'Fashion & Footwear',
    note: 'Stylish shoe advertisements and fashion promotions.'
  },
  {
    slug: 'beauty-makeup',
    name: 'Beauty & Makeup',
    note: 'Elegant beauty campaigns, makeup and skincare promotions.'
  },
  {
    slug: 'brand-advertising',
    name: 'Brand Advertising',
    note: 'Creative product advertisements and brand campaigns.'
  },
  {
    slug: 'social-media',
    name: 'Social Media Designs',
    note: 'Eye-catching posts, stories and digital campaigns.'
  }
];

export const catName = (s) =>
  CATS.find((c) => c.slug === s)?.name || s;

// =====================================
// AUTOMATIC API CONFIGURATION
// =====================================

const API_BASE = 
  ['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost:5000/api'
    : 'https://creative-portfolio-website-o4e5.onrender.com/api';

// =====================================
// API FUNCTION
// =====================================

export const api = async (path, opts = {}, token) => {
  const r = await fetch(`${API_BASE}${path}`, {
    ...opts,
    headers: {
      ...(opts.headers || {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    }
  });

  const d = await r.json().catch(() => ({}));

  if (!r.ok) {
    throw new Error(d.error || `Request failed: ${r.status}`);
  }

  return d;
};