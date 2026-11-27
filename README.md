# KENDER V14 - Drive conectado
1. Sube TODO el contenido del ZIP a GitHub (reemplaza archivos). No subas el ZIP como archivo.
2. Vercel hace deploy automatico. Variables ya puestas: DRIVE_API_KEY, DRIVE_FOLDER_ID.
3. Verifica /api/media -> success:true
4. La galeria lee /api/media en vivo. Subir a Drive = aparece en web sin redeploy.
MAPEO: Fotos Productos->Marcas, Retratos->Retratos de Exterior, Gubernamental->Gubernamentales, Constructoras e Inmobiliarias->Constructoras e Inmobiliaria. Videos GYM->Marcas, Corporativos->Eventos Corporativos.
Limites: 25 fotos / 7 videos por categoria. Bodas recursivo OK. Sin links de Drive visibles.
