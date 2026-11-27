export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  const API_KEY=process.env.DRIVE_API_KEY;
  const ROOT=process.env.DRIVE_FOLDER_ID;
  if(!API_KEY||!ROOT) return res.status(500).json({success:false,error:'Faltan DRIVE_API_KEY / DRIVE_FOLDER_ID'});
  const list=async(folderId)=>{
    let files=[],pageToken='';
    do{
      const u='https://www.googleapis.com/drive/v3/files?q=%27'+folderId+'%27+in+parents+and+trashed=false&fields=nextPageToken,files(id,name,mimeType)&pageSize=1000&pageToken='+pageToken+'&key='+API_KEY;
      const r=await fetch(u); const j=await r.json(); if(j.error) throw new Error(j.error.message);
      files=files.concat(j.files||[]); pageToken=j.nextPageToken||'';
    }while(pageToken);
    return files;
  };
  const walk=async(folderId,out)=>{
    const items=await list(folderId);
    for(const it of items){
      if(it.mimeType==='application/vnd.google-apps.folder'){ await walk(it.id,out); }
      else if(it.mimeType.startsWith('image/')||it.mimeType.startsWith('video/')){
        out.push({id:it.id,name:it.name,mimeType:it.mimeType,type:it.mimeType.startsWith('image/')?'image':'video',directUrl:'https://drive.google.com/uc?export=view&id='+it.id,previewUrl:'https://drive.google.com/file/d/'+it.id+'/preview',thumb:'https://drive.google.com/thumbnail?id='+it.id+'&sz=w1200'});
      }
    }
  };
  try{
    const rootItems=await list(ROOT);
    const fotos={},videos={};
    for(const top of rootItems){
      if(top.mimeType!=='application/vnd.google-apps.folder') continue;
      const isFotos=top.name.toLowerCase().includes('foto');
      const isVideos=top.name.toLowerCase().includes('video');
      const cats=await list(top.id);
      for(const cat of cats){
        if(cat.mimeType!=='application/vnd.google-apps.folder') continue;
        const out=[]; await walk(cat.id,out);
        if(isFotos) fotos[cat.name]=out;
        if(isVideos) videos[cat.name]=out;
      }
    }
    return res.status(200).json({success:true,fotos,videos});
  }catch(e){ return res.status(500).json({success:false,error:e.message}); }
}
allFiles.push({
  id: f.id,
  name: f.name,
  mimeType: f.mimeType,
  type: f.mimeType.startsWith('video/') ? 'video' : 'image',
  directUrl: `https://drive.google.com/uc?export=view&id=${f.id}`,
  previewUrl: `https://drive.google.com/file/d/${f.id}/preview`,
  driveLink: f.webViewLink,
  // ← AGREGAR ESTO:
  thumb: `https://drive.google.com/thumbnail?id=${f.id}&sz=w1200`
});
