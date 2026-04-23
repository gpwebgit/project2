import express from 'express';
import multer from 'multer';
import { uploadImage, uploadVideo } from '../lib/meta';
import { MetaCredentials } from '../lib/types';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 * 1024 }, // 4GB max (videos)
});

function getCredentials(): MetaCredentials {
  const { META_ACCESS_TOKEN, META_AD_ACCOUNT_ID, META_APP_ID, META_APP_SECRET, META_PAGE_ID } =
    process.env;
  if (!META_ACCESS_TOKEN || !META_AD_ACCOUNT_ID || !META_PAGE_ID) {
    throw new Error('Credenziali Meta API non configurate.');
  }
  return {
    accessToken: META_ACCESS_TOKEN,
    adAccountId: META_AD_ACCOUNT_ID,
    appId: META_APP_ID || '',
    appSecret: META_APP_SECRET || '',
    pageId: META_PAGE_ID,
  };
}

router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nessun file ricevuto' });
    }

    const credentials = getCredentials();
    const { buffer, originalname, mimetype } = req.file;

    if (mimetype.startsWith('image/')) {
      const result = await uploadImage(credentials, buffer, originalname);
      return res.json({ hash: result.hash, url: result.url, type: 'image' });
    } else if (mimetype.startsWith('video/')) {
      const result = await uploadVideo(credentials, buffer, originalname, originalname);
      return res.json({ videoId: result.id, type: 'video' });
    } else {
      return res.status(400).json({
        error: 'Tipo file non supportato. Usa immagini (JPG, PNG, WebP) o video (MP4, MOV).',
      });
    }
  } catch (err) {
    console.error('[media/upload]', err);
    const message = err instanceof Error ? err.message : 'Upload fallito';
    res.status(500).json({ error: message });
  }
});

export default router;
