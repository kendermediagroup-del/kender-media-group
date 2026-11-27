export default async function handler(req, res) {
  const API_KEY = process.env.DRIVE_API_KEY;
  const ROOT = process.env.DRIVE_FOLDER_ID;
  if (!API_KEY || !ROOT) return res.status(500).json({ error: 'Faltan vars' });

  try {
    const foldersUrl = `https://www.googleapis.com/drive/v3/files?q='${ROOT}'+in+parents+and+mimeType='application/vnd.google-apps.folder'+and+trashed=false&fields=files(id,name)&key=${API_KEY}`;
    const foldersRes = await fetch(foldersUrl);
    const foldersData = await foldersRes.json();
    const folders = foldersData.files || [];
    const results = {};

    for (const folder of folders) {
      const filesUrl = `https://www.googleapis.com/drive/v3/files?q='${folder.id}'+in+parents+and+trashed=false&fields=files(id,name,mimeType,thumbnailLink,webViewLink)&pageSize=100&key=${API_KEY}`;
      const filesRes = await fetch(filesUrl);
      const filesData = await filesRes.json();
      results[folder.name] = (filesData.files || []).map(f => ({
        id: f.id,
        name: f.name,
        mimeType: f.mimeType,
        type: f.mimeType.startsWith('video/') ? 'video' : 'image',
        directUrl: `https://drive.google.com/uc?export=view&id=${f.id}`,
        previewUrl: `https://drive.google.com/file/d/${f.id}/preview`,
        driveLink: f.webViewLink
      }));
    }
    return res.status(200).json({ success: true, folders: folders.map(f => f.name), data: results });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
