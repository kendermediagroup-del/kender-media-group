export default async function handler(req, res) {
  try {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/json');
    const API_KEY = process.env.DRIVE_API_KEY;
    const ROOT = process.env.DRIVE_FOLDER_ID;
    if (!API_KEY) return res.status(500).json({ success: false, error: 'Falta DRIVE_API_KEY en Vercel' });
    if (!ROOT) return res.status(500).json({ success: false, error: 'Falta DRIVE_FOLDER_ID en Vercel' });
    const cleanKey = String(API_KEY).trim();
    const cleanRoot = String(ROOT).trim().replace(/["']/g, '');
    async function list(folderId) {
      let files = [];
      let pageToken = '';
      let guard = 0;
      do {
        guard++; if (guard > 20) break;
        const q = encodeURIComponent("'" + folderId + "' in parents and trashed=false");
        const url = 'https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=nextPageToken,files(id,name,mimeType)&pageSize=1000' + (pageToken ? '&pageToken=' + pageToken : '') + '&key=' + cleanKey;
        const r = await fetch(url);
        const j = await r.json();
        if (j.error) throw new Error('Google Drive: ' + (j.error.message || JSON.stringify(j.error)));
        files = files.concat(j.files || []);
        pageToken = j.nextPageToken || '';
      } while (pageToken);
      return files;
    }
    async function walk(folderId, out, depth) {
      if (depth > 6) return;
      const items = await list(folderId);
      for (const it of items) {
        if (it.mimeType === 'application/vnd.google-apps.folder') { await walk(it.id, out, depth + 1); }
        else if (it.mimeType && (it.mimeType.startsWith('image/') || it.mimeType.startsWith('video/'))) {
          out.push({ id: it.id, name: it.name, mimeType: it.mimeType, type: it.mimeType.startsWith('image/') ? 'image' : 'video', directUrl: 'https://drive.google.com/uc?export=view&id=' + it.id, previewUrl: 'https://drive.google.com/file/d/' + it.id + '/preview', thumb: 'https://drive.google.com/thumbnail?id=' + it.id + '&sz=w1200' });
        }
      }
    }
    const rootItems = await list(cleanRoot);
    const fotos = {};
    const videos = {};
    for (const top of rootItems) {
      if (top.mimeType !== 'application/vnd.google-apps.folder') continue;
      const nameLow = (top.name || '').toLowerCase();
      const isFotos = nameLow.includes('foto');
      const isVideos = nameLow.includes('video');
      if (!isFotos && !isVideos) continue;
      const cats = await list(top.id);
      for (const cat of cats) {
        if (cat.mimeType !== 'application/vnd.google-apps.folder') continue;
        const out = [];
        await walk(cat.id, out, 0);
        if (isFotos) fotos[cat.name] = out;
        if (isVideos) videos[cat.name] = out;
      }
    }
    return res.status(200).json({ success: true, fotos, videos });
  } catch (e) {
    return res.status(500).json({ success: false, error: String((e && e.message) || e) });
  }
}
