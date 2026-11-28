export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  try {
    const API_KEY = process.env.DRIVE_API_KEY;
    const ROOT_ID = process.env.DRIVE_FOLDER_ID;
    // Carpeta Hero que me pasaste. Si la pones como variable HERO_FOLDER_ID en Vercel, esa manda. Si no, uso este ID.
    const HERO_ID = (process.env.HERO_FOLDER_ID || '1ACgMfFnI1MeVG3h2mw7a-P9X7-BHBZq2').split(/[?&#]/)[0].trim();
    if (!API_KEY || !ROOT_ID) return res.status(500).json({ success: false, error: 'Faltan variables DRIVE_API_KEY / DRIVE_FOLDER_ID en Vercel' });
    const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    const cleanId = (id) => String(id || '').split(/[?&#]/)[0].trim();
    async function listChildren(folderId) {
      let files = []; let pageToken = '';
      do {
        const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(`'${cleanId(folderId)}' in parents and trashed=false`)}&fields=nextPageToken,files(id,name,mimeType,thumbnailLink)&pageSize=1000&key=${API_KEY}${pageToken ? `&pageToken=${pageToken}` : ''}`;
        const r = await fetch(url); const j = await r.json();
        if (j.error) throw new Error(j.error.message || 'Error Drive API');
        files = files.concat(j.files || []); pageToken = j.nextPageToken || '';
      } while (pageToken);
      return files;
    }
    // Streaming real de Drive vía API. El uc?export=download bloquea videos grandes y dejaba el Hero en negro.
    const toMedia = (f, type) => ({
      id: f.id, name: f.name, mimeType: f.mimeType, type,
      directUrl: `https://www.googleapis.com/drive/v3/files/${f.id}?alt=media&key=${API_KEY}`,
      previewUrl: `https://drive.google.com/file/d/${f.id}/preview`,
      thumb: f.thumbnailLink ? f.thumbnailLink.replace(/=s\d+/, '=s1200') : `https://drive.google.com/thumbnail?id=${f.id}&sz=w1200`
    });
    async function walk(folderId, section, category, out) {
      const children = await listChildren(folderId);
      for (const f of children) {
        if (f.mimeType === 'application/vnd.google-apps.folder') {
          if (section === null) {
            const n = norm(f.name);
            if (n === 'fotos') await walk(f.id, 'Fotos', null, out);
            else if (n === 'videos') await walk(f.id, 'Videos', null, out);
            else if (n === 'hero') await walk(f.id, 'Hero', null, out);
            else await walk(f.id, null, null, out);
          } else if (section === 'Hero') { await walk(f.id, 'Hero', null, out); }
          else { await walk(f.id, section, category || f.name, out); }
        } else {
          const isImg = f.mimeType && f.mimeType.startsWith('image/');
          const isVid = f.mimeType && f.mimeType.startsWith('video/');
          if (!isImg && !isVid) continue;
          const type = isImg ? 'image' : 'video';
          if (section === 'Hero') { if (isVid) out.hero.push(toMedia(f, 'video')); }
          else if (section === 'Fotos') { if (isImg) { out.fotos[category || 'Sin categoría'] = out.fotos[category || 'Sin categoría'] || []; out.fotos[category || 'Sin categoría'].push(toMedia(f, 'image')); } }
          else if (section === 'Videos') { if (isVid) { out.videos[category || 'Sin categoría'] = out.videos[category || 'Sin categoría'] || []; out.videos[category || 'Sin categoría'].push(toMedia(f, 'video')); } }
        }
      }
    }
    const out = { fotos: {}, videos: {}, hero: [] };
    await walk(ROOT_ID, null, null, out);
    // Si dentro de la raíz no apareció Hero (porque tu carpeta Hero está aparte), la leo directo con su ID.
    if (!out.hero.length && HERO_ID && HERO_ID !== cleanId(ROOT_ID)) {
      try { await walk(HERO_ID, 'Hero', null, out); } catch (e) { /* si falla, queda vacío y el front usa foto */ }
    }
    return res.status(200).json({ success: true, ...out });
  } catch (e) {
    return res.status(500).json({ success: false, error: String(e.message || e) });
  }
}
