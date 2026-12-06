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

export const api = async (path, opts = {}, token) => {
  const r = await fetch('/api' + path, {
    ...opts,
    headers: {
      ...(opts.headers || {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {})
    }
  });

  const d = await r.json().catch(() => ({}));

  if (!r.ok) {
    throw new Error(d.error || 'Something went wrong.');
  }

  return d;
};