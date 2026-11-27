// api/media.js - Kender Media - FINAL CORREGIDO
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
      let allFiles = [];
      for (const f of (d.files || [])) {
        if (f.mimeType === 'application/vnd.google-apps.folder') {
          const subFiles = await listFiles(f.id);
          allFiles = [...allFiles, ...subFiles];
        } else {
          allFiles.push({
            id: f.id,
            name: f.name,
            mimeType: f.mimeType,
            type: f.mimeType.startsWith('video/') ? 'video' : 'image',
            directUrl: `https://drive.google.com/uc?export=view&id=${f.id}`,
            previewUrl: `https://drive.google.com/file/d/${f.id}/preview`,
            driveLink: f.webViewLink
          });
        }
      }
      return allFiles;
    }

    const fotosData = {};
    const videosData = {};

    if (fotoFolder) {
      const cats = await listSubfolders(fotoFolder.id);
      for (const c of cats) {
        fotosData[c.name] = await listFiles(c.id);
      }
    }
    if (videoFolder) {
      const cats = await listSubfolders(videoFolder.id);
      for (const c of cats) {
        videosData[c.name] = await listFiles(c.id);
      }
    }

    return res.status(200).json({ success: true, fotos: fotosData, videos: videosData });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
