export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  try {
    const API_KEY = process.env.DRIVE_API_KEY;
    const ROOT_ID = process.env.DRIVE_FOLDER_ID;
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

    const toMedia = (f, type) => ({
      id: f.id, name: f.name, mimeType: f.mimeType, type,
      directUrl: `https://drive.google.com/uc?export=download&id=${f.id}`,
      previewUrl: `https://drive.google.com/file/d/${f.id}/preview`,
      thumb: f.thumbnailLink ? f.thumbnailLink.replace(/=s\d+/, '=s1200') : `https://drive.google.com/thumbnail?id=${f.id}&sz=w1200`
    });

    // Recorre recursivamente. section = Fotos | Videos | Hero. category = 1er nivel dentro de Fotos/Videos.
    async function walk(folderId, section, category, out) {
      const children = await listChildren(folderId);
      for (const f of children) {
        if (f.mimeType === 'application/vnd.google-apps.folder') {
          if (section === null) {
            const n = norm(f.name);
            if (n === 'fotos' || n === 'fotosportafolios' || n === 'fotosparaweb') await walk(f.id, 'Fotos', null, out);
            else if (n === 'videos' || n === 'videosportafolios') await walk(f.id, 'Videos', null, out);
            else if (n === 'hero') await walk(f.id, 'Hero', null, out);
            else await walk(f.id, null, null, out); // carpeta raíz con otro nombre
          } else if (section === 'Hero') {
            await walk(f.id, 'Hero', null, out); // subcarpetas dentro de Hero también cuentan
          } else {
            // Dentro de Fotos/Videos: el 1er nivel es la categoría. Lo que esté más adentro (ej. Bodas > Boda X) sigue siendo esa categoría.
            await walk(f.id, section, category || f.name, out);
          }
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
    return res.status(200).json({ success: true, ...out });
  } catch (e) {
    return res.status(500).json({ success: false, error: String(e.message || e) });
  }
}
