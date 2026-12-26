import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { v2 as cloudinary } from 'cloudinary';

// =====================================
// CATEGORIES
// =====================================

const CATEGORIES = [
  'food-menu',
  'festival-creatives',
  'fashion-footwear',
  'beauty-makeup',
  'brand-advertising',
  'social-media'
];

// =====================================
// CLOUDINARY CONFIGURATION
// =====================================

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// =====================================
// MULTER CONFIGURATION
// =====================================

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 12 * 1024 * 1024,
    files: 12
  },

  fileFilter: (_, file, cb) => {
    const allowed = /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype);

    if (allowed) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WEBP and GIF images are allowed.'));
    }
  }
});

// =====================================
// IMAGE SCHEMA
// =====================================

const imageSchema = new mongoose.Schema({
  url: String,
  publicId: String
}, { _id: false });

// =====================================
// PROJECT MODEL
// =====================================

const Project = mongoose.model(
  'Project',
  new mongoose.Schema({
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: ''
    },

    category: {
      type: String,
      enum: CATEGORIES,
      required: true
    },

    images: [imageSchema],

    published: {
      type: Boolean,
      default: false
    }
  }, { timestamps: true })
);

// =====================================
// CERTIFICATE MODEL
// =====================================

const Certificate = mongoose.model(
  'Certificate',
  new mongoose.Schema({
    title: {
      type: String,
      required: true,
      trim: true
    },

    issuer: {
      type: String,
      default: 'JUNO',
      trim: true
    },

    date: {
      type: String,
      default: ''
    },

    image: {
      type: imageSchema,
      required: true
    },

    published: {
      type: Boolean,
      default: true
    }
  }, { timestamps: true })
);

// =====================================
// PROFILE MODEL
// =====================================

const Profile = mongoose.model(
  'Profile',
  new mongoose.Schema({
    name: {
      type: String,
      default: 'Mehak Jain'
    },

    image: imageSchema,
    heroImage: imageSchema,
    aboutImage1: imageSchema,
    aboutImage2: imageSchema,
    aboutImage3: imageSchema

  }, { timestamps: true })
);

// =====================================
// PASSWORD SECURITY
// =====================================

const sha = (s) =>
  crypto.createHash('sha256').update(String(s)).digest();

const same = (a, b) =>
  crypto.timingSafeEqual(sha(a), sha(b));

// =====================================
// ADMIN AUTHENTICATION
// =====================================

const auth = (req, res, next) => {
  try {
    jwt.verify(
      (req.headers.authorization || '').replace('Bearer ', ''),
      process.env.JWT_SECRET
    );

    next();

  } catch {
    res.status(401).json({
      error: 'Please sign in again.'
    });
  }
};

// =====================================
// CLOUDINARY UPLOAD
// =====================================

const push = (file, folder = 'portfolio') =>
  new Promise((resolve, reject) => {

    cloudinary.uploader.upload_stream(
      { folder },

      (error, result) => {

        if (error) {
          return reject(error);
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id
        });

      }

    ).end(file.buffer);

  });

// EXPRESS APP
// =====================================

const app = express();

app.set('trust proxy', 1);

console.log('Express trust proxy:', app.get('trust proxy'));

// IMPORTANT: Trust Render's reverse proxy
app.set('trust proxy', 1);

// =====================================
// CORS CONFIGURATION - FIXED
// =====================================

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',

  ...(process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map(origin => origin.trim().replace(/\/$/, ''))
    .filter(Boolean)
];

const corsOptions = {
  origin: (origin, callback) => {

    if (!origin) {
      return callback(null, true);
    }

    const isLocalhost =
      /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);

    if (
      allowedOrigins.includes(origin) ||
      isLocalhost
    ) {
      return callback(null, true);
    }

    return callback(
      new Error(`CORS blocked for origin: ${origin}`)
    );

  },

  credentials: true,

  methods: [
    'GET',
    'POST',
    'PUT',
    'DELETE',
    'OPTIONS'
  ],

  allowedHeaders: [
    'Content-Type',
    'Authorization'
  ]
};

app.use(cors(corsOptions));

app.use(express.json());

// =====================================
// HEALTH CHECK
// =====================================

app.get('/', (_, res) => {

  res.json({
    message: 'Mehak Jain Portfolio API is running.'
  });

});

// =====================================
// LOGIN
// =====================================

app.post(
  '/api/login',

  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10
  }),

  (req, res) => {

    const {
      email = '',
      password = ''
    } = req.body;

    if (
      same(email, process.env.ADMIN_EMAIL) &&
      same(password, process.env.ADMIN_PASSWORD)
    ) {

      return res.json({

        token: jwt.sign(
          { admin: true },
          process.env.JWT_SECRET,
          { expiresIn: '12h' }
        )

      });

    }

    res.status(401).json({
      error: 'Email or password is incorrect.'
    });

  }
);

// =====================================
// PUBLIC PROJECTS
// =====================================

app.get('/api/projects', async (req, res) => {

  try {

    const q = {
      published: true
    };

    if (CATEGORIES.includes(req.query.category)) {
      q.category = req.query.category;
    }

    const projects = await Project.find(q)
      .sort('-createdAt')
      .limit(Number(req.query.limit) || 100);

    res.json(projects);

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});

// =====================================
// PUBLIC CERTIFICATES
// =====================================

app.get('/api/certificates', async (_, res) => {

  try {

    const certificates = await Certificate.find({
      published: true
    }).sort('-date -createdAt');

    res.json(certificates);

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});

// =====================================
// PUBLIC PROFILE
// =====================================

app.get('/api/profile', async (_, res) => {

  try {

    const profile = await Profile.findOne();

    res.json(profile || {
      name: 'Mehak Jain',
      image: null,
      heroImage: null,
      aboutImage1: null,
      aboutImage2: null,
      aboutImage3: null
    });

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});

// =====================================
// ADMIN PROJECTS
// =====================================

// GET PROJECTS

app.get('/api/admin/projects', auth, async (_, res) => {

  try {

    res.json(
      await Project.find().sort('-createdAt')
    );

  } catch (e) {

    res.status(500).json({
      error: e.message
    });

  }

});

// ADD PROJECT

app.post(
  '/api/admin/projects',
  auth,
  upload.array('images', 12),

  async (req, res) => {

    try {

      const images = await Promise.all(
        (req.files || []).map(file =>
          push(file, 'portfolio/projects')
        )
      );

      const {
        title,
        description,
        category,
        published
      } = req.body;

      const project = await Project.create({
        title,
        description,
        category,
        images,
        published: published === 'true'
      });

      res.status(201).json(project);

    } catch (e) {

      res.status(400).json({
        error: e.message
      });

    }

  }
);

// EDIT PROJECT

app.put(
  '/api/admin/projects/:id',
  auth,
  upload.array('images', 12),

  async (req, res) => {

    try {

      const p = await Project.findById(req.params.id);

      if (!p) {
        return res.status(404).json({
          error: 'Project not found.'
        });
      }

      const remove = JSON.parse(
        req.body.removeImages || '[]'
      );

      await Promise.all(
        remove.map(id =>
          cloudinary.uploader.destroy(id)
        )
      );

      p.images = p.images
        .filter(image => !remove.includes(image.publicId))
        .concat(
          await Promise.all(
            (req.files || []).map(file =>
              push(file, 'portfolio/projects')
            )
          )
        );

      for (const key of [
        'title',
        'description',
        'category'
      ]) {

        if (req.body[key] !== undefined) {
          p[key] = req.body[key];
        }

      }

      if (req.body.published !== undefined) {
        p.published = req.body.published === 'true';
      }

      res.json(await p.save());

    } catch (e) {

      res.status(400).json({
        error: e.message
      });

    }

  }
);

// DELETE PROJECT

app.delete(
  '/api/admin/projects/:id',
  auth,

  async (req, res) => {

    try {

      const p = await Project.findByIdAndDelete(
        req.params.id
      );

      if (p) {

        await Promise.all(
          p.images.map(image =>
            cloudinary.uploader.destroy(image.publicId)
          )
        );

      }

      res.json({ ok: true });

    } catch (e) {

      res.status(400).json({
        error: e.message
      });

    }

  }
);

// =====================================
// ADMIN CERTIFICATES
// =====================================

// GET CERTIFICATES

app.get(
  '/api/admin/certificates',
  auth,

  async (_, res) => {

    try {

      res.json(
        await Certificate.find().sort('-createdAt')
      );

    } catch (e) {

      res.status(500).json({
        error: e.message
      });

    }

  }
);

// ADD CERTIFICATE

app.post(
  '/api/admin/certificates',
  auth,
  upload.single('image'),

  async (req, res) => {

    try {

      if (!req.file) {
        return res.status(400).json({
          error: 'Please select a certificate image.'
        });
      }

      const {
        title,
        issuer = 'JUNO',
        date = '',
        published = 'true'
      } = req.body;

      if (!title?.trim()) {
        return res.status(400).json({
          error: 'Certificate title is required.'
        });
      }

      const image = await push(
        req.file,
        'portfolio/certificates'
      );

      const certificate = await Certificate.create({
        title: title.trim(),
        issuer,
        date,
        image,
        published: published === 'true'
      });

      res.status(201).json(certificate);

    } catch (e) {

      res.status(400).json({
        error: e.message
      });

    }

  }
);

// DELETE CERTIFICATE

app.delete(
  '/api/admin/certificates/:id',
  auth,

  async (req, res) => {

    try {

      const certificate =
        await Certificate.findByIdAndDelete(
          req.params.id
        );

      if (certificate?.image?.publicId) {

        await cloudinary.uploader.destroy(
          certificate.image.publicId
        );

      }

      res.json({ ok: true });

    } catch (e) {

      res.status(400).json({
        error: e.message
      });

    }

  }
);

// =====================================
// ADMIN PROFILE
// =====================================

// GET PROFILE

app.get(
  '/api/admin/profile',
  auth,

  async (_, res) => {

    try {

      const profile = await Profile.findOne();

      res.json(profile || {
        name: 'Mehak Jain',
        image: null,
        heroImage: null,
        aboutImage1: null,
        aboutImage2: null,
        aboutImage3: null
      });

    } catch (e) {

      res.status(500).json({
        error: e.message
      });

    }

  }
);

// =====================================
// UPLOAD / REPLACE PROFILE PHOTOS
// =====================================

app.put(
  '/api/admin/profile',
  auth,

  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'heroImage', maxCount: 1 },
    { name: 'aboutImage1', maxCount: 1 },
    { name: 'aboutImage2', maxCount: 1 },
    { name: 'aboutImage3', maxCount: 1 }
  ]),

  async (req, res) => {

    const uploadedImages = [];

    try {

      let profile = await Profile.findOne();

      if (!profile) {

        profile = new Profile({
          name: 'Mehak Jain'
        });

      }

      const imageFields = [
        'image',
        'heroImage',
        'aboutImage1',
        'aboutImage2',
        'aboutImage3'
      ];

      for (const field of imageFields) {

        const file = req.files?.[field]?.[0];

        if (!file) continue;

        const newImage = await push(
          file,
          `portfolio/${field}`
        );

        uploadedImages.push(newImage);

        const oldPublicId = profile[field]?.publicId;

        profile[field] = newImage;

        if (oldPublicId) {

          try {

            await cloudinary.uploader.destroy(oldPublicId);

          } catch (error) {

            console.error(
              'Old image cleanup failed:',
              error.message
            );

          }

        }

      }

      await profile.save();

      res.json(profile);

    } catch (e) {

      for (const image of uploadedImages) {

        try {

          await cloudinary.uploader.destroy(
            image.publicId
          );

        } catch {}

      }

      res.status(400).json({
        error: e.message
      });

    }

  }
);

// =====================================
// ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {

  console.error('Server error:', err.message);

  if (res.headersSent) {
    return next(err);
  }

  res.status(err instanceof multer.MulterError ? 400 : 500).json({
    error: err.message || 'Something went wrong.'
  });

});

// =====================================
// DATABASE CONNECTION
// =====================================

await mongoose.connect(process.env.MONGO_URI);

console.log('MongoDB connected successfully');

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log(`API running on port ${PORT}`);

  console.log(
    'Allowed frontend origins:',
    allowedOrigins
  );

});
