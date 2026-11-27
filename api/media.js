// api/media.js - Kender Media - Acepta Fotos/Foto y Videos/Video
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const API_KEY = process.env.DRIVE_API_KEY;
  const ROOT = process.env.DRIVE_FOLDER_ID;
  if (!API_KEY || !ROOT) return res.status(500).json({ error: 'Faltan vars' });

  try {
    const rootUrl = `https://www.googleapis.com/drive/v3/files?q='${ROOT}'+in+parents+and+mimeType='application/vnd.google-apps.folder'+and+trashed=false&fields=files(id,name)&key=${API_KEY}`;
    const rootRes = await fetch(rootUrl);
    const rootData = await rootRes.json();
    const rootFolders = rootData.files || [];

    const fotoFolder = rootFolders.find(f => ['foto','fotos'].includes(f.name.toLowerCase()));
    const videoFolder = rootFolders.find(f => ['video','videos'].includes(f.name.toLowerCase()));

    async function listSubfolders(parentId) {
      const url = `https://www.googleapis.com/drive/v3/files?q='${parentId}'+in+parents+and+mimeType='application/vnd.google-apps.folder'+and+trashed=false&fields=files(id,name)&pageSize=100&key=${API_KEY}`;
      const r = await fetch(url);
      const d = await r.json();
      return d.files || [];
    }
async function listFiles(folderId) {
  const url = `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+trashed=false&fields=files(id,name,mimeType,thumbnailLink,webViewLink)&pageSize=100&key=${API_KEY}`;
  const r = await fetch(url);
  const d = await r.json();
  let all = [];
  for (const f of (d.files || [])) {
    if (f.mimeType === 'application/vnd.google-apps.folder') {
      const sub = await listFiles(f.id);
      all = [...all, ...sub];
    } else {
      all.push({
        id: f.id, name: f.name, mimeType: f.mimeType,
        type: f.mimeType.startsWith('video/') ? 'video' : 'image',
        directUrl: `https://drive.google.com/uc?export=view&id=${f.id}`,
        previewUrl: `https://drive.google.com/file/d/${f.id}/preview`,
        driveLink: f.webViewLink
      });
    }
  }
  return all;
}

   const MAP_FOTOS = {
  "Retratos": "Retratos de Exterior",
  "Retratos en Estudio": "Retratos de Estudio",
  "Retratos en Exterior": "Retratos de Exterior",
  "Gubernamental": "Gubernamentales",
  "Constructoras e Inmobiliarias": "Constructoras e Inmobiliaria",
  "Productos": "Marcas",
  "Marcas": "Marcas",
  "Bodas": "Bodas",
  "Quinceañera": "Quinceañeras",
  "Cumpleaños": "Cumpleaños",
  "Eventos Corporativos": "Eventos Corporativos",
};

    if (fotoFolder) {
      const cats = await listSubfolders(fotoFolder.id);
      for (const c of cats) result.fotos[c.name] = await listFiles(c.id);
    }
    if (videoFolder) {
      const cats = await listSubfolders(videoFolder.id);
      for (const c of cats) result.videos[c.name] = await listFiles(c.id);
    }
    return res.status(200).json({ success: true, ...result });
  } catch (e) { return res.status(500).json({ error: e.message }); }
}
