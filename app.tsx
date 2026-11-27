import React, {useEffect,useMemo,useState} from 'react';
type Media={id:string;name:string;mimeType:string;type:'image'|'video';directUrl:string;previewUrl:string;thumb:string};
type DriveData={fotos:Record<string,Media[]>;videos:Record<string,Media[]>};
const PHOTO_CATS=[{es:'Eventos Corporativos',en:'Corporate Events'},{es:'Gubernamentales',en:'Governmental'},{es:'Retratos de Estudio',en:'Studio Portraits'},{es:'Retratos de Exterior',en:'Outdoor Portraits'},{es:'Marcas',en:'Brands'},{es:'Quinceañeras',en:'Quinceañeras'},{es:'Bodas',en:'Weddings'},{es:'Constructoras e Inmobiliaria',en:'Construction & Real Estate'},{es:'Cumpleaños',en:'Birthdays'}];
const VIDEO_CATS=[{es:'Eventos Corporativos',en:'Corporate Events'},{es:'Marcas',en:'Brands'},{es:'Cumpleaños',en:'Birthdays'},{es:'Quinceañeras',en:'Quinceañeras'},{es:'Constructoras e Inmobiliaria',en:'Construction & Real Estate'}];
const PHOTO_MAP:Record<string,string>={'Eventos Corporativos':'Eventos Corporativos','Gubernamental':'Gubernamentales','Gubernamentales':'Gubernamentales','Retratos en Estudio':'Retratos de Estudio','Retratos de Estudio':'Retratos de Estudio','Retratos en Exterior':'Retratos de Exterior','Retratos de Exterior':'Retratos de Exterior','Retratos':'Retratos de Exterior','Marcas':'Marcas','Productos':'Marcas','Bodas':'Bodas','Constructoras e Inmobiliarias':'Constructoras e Inmobiliaria','Constructoras e Inmobiliaria':'Constructoras e Inmobiliaria','Cumpleaños':'Cumpleaños','Quinceañera':'Quinceañeras','Quinceañeras':'Quinceañeras'};
const VIDEO_MAP:Record<string,string>={'Corporativos':'Eventos Corporativos','Eventos Corporativos':'Eventos Corporativos','Marcas':'Marcas','GYM':'Marcas','Gym':'Marcas','Cumpleaños':'Cumpleaños','Quinceañeras':'Quinceañeras','Quinceañera':'Quinceañeras','Constructora e Inmobiliaria':'Constructoras e Inmobiliaria','Constructoras e Inmobiliaria':'Constructoras e Inmobiliaria','Gubernamentales':'Eventos Corporativos','Escolares':'Eventos Corporativos'};
const T={es:{nav:['Inicio','Portafolio','Nosotros','Reseñas','Cotizar'],heroTitle:'CONTAMOS HISTORIAS QUE MERECEN SER RECORDADAS',heroSub:'Fotografía y video corporativo, de marcas y eventos sociales en República Dominicana.',cta:'COTIZAR',photos:'Fotografía',videos:'Video',quote:'Cotizar esta categoría',loading:'Cargando portafolio desde Drive…',aboutTitle:'SOBRE NOSOTROS',about:'Kender Media Group es una empresa audiovisual dominicana especializada en fotografía y video corporativo, de marcas y eventos sociales. Convertimos cada momento en una pieza visual con estándar cinematográfico.',reviewsTitle:'LO QUE DICEN NUESTROS CLIENTES'},en:{nav:['Home','Portfolio','About','Reviews','Quote'],heroTitle:'WE TELL STORIES WORTH REMEMBERING',heroSub:'Corporate, brand and social event photography & video in the Dominican Republic.',cta:'GET A QUOTE',photos:'Photography',videos:'Video',quote:'Quote this category',loading:'Loading portfolio from Drive…',aboutTitle:'ABOUT US',about:'Kender Media Group is a Dominican audiovisual company specialized in corporate, brand and social event photography & video. We turn every moment into a cinematic visual piece.',reviewsTitle:'WHAT OUR CLIENTS SAY'}};
const REVIEWS=[{n:'Raul',t:'Profesionalismo total, entregaron todo a tiempo y con una calidad increíble.'},{n:'Railing',t:'El equipo entendió exactamente lo que queríamos para nuestra marca.'},{n:'Jesus',t:'Videos y fotos que superaron nuestras expectativas. 100% recomendados.'},{n:'Roberto',t:'Atención impecable y un resultado cinematográfico.'},{n:'Laura',t:'Cada detalle cuidado. Volvería a contratarlos sin pensarlo.'}];
export default function App(){
 const [lang,setLang]=useState<'es'|'en'>('es');
 const [tab,setTab]=useState<'fotos'|'videos'>('fotos');
 const [drive,setDrive]=useState<DriveData|null>(null);
 const [err,setErr]=useState('');
 const [open,setOpen]=useState<{cat:string;idx:number}|null>(null);
 const [quoteCat,setQuoteCat]=useState('');
 const [form,setForm]=useState({nombre:'',telefono:'',email:'',mensaje:''});
 const t=T[lang];
 useEffect(()=>{ fetch('/api/media').then(r=>r.json()).then(d=>{ if(d.success) setDrive({fotos:d.fotos||{},videos:d.videos||{}}); else setErr('No se pudo cargar Drive'); }).catch(()=>setErr('No se pudo cargar Drive')); },[]);
 const photosByCat=useMemo(()=>{ const out:Record<string,Media[]>={}; PHOTO_CATS.forEach(c=>out[c.es]=[]); if(!drive) return out; Object.entries(drive.fotos||{}).forEach(([dc,items])=>{ const site=PHOTO_MAP[dc]||dc; if(out[site]) out[site]=[...out[site],...items].slice(0,25); }); return out; },[drive]);
 const videosByCat=useMemo(()=>{ const out:Record<string,Media[]>={}; VIDEO_CATS.forEach(c=>out[c.es]=[]); if(!drive) return out; Object.entries(drive.videos||{}).forEach(([dc,items])=>{ const site=VIDEO_MAP[dc]||dc; if(out[site]) out[site]=[...out[site],...items].slice(0,7); }); return out; },[drive]);
 const cats=tab==='fotos'?PHOTO_CATS:VIDEO_CATS;
 const getItems=(cat:string)=> tab==='fotos'? (photosByCat[cat]||[]) : (videosByCat[cat]||[]);
 const allPhotos=useMemo(()=>Object.values(photosByCat).flat().slice(0,8),[photosByCat]);
 const sendQuote=(channel:'wa'|'mail')=>{ const msg='Hola Kender Media Group, soy '+form.nombre+'. Categoría: '+(quoteCat||'General')+'. Tel: '+form.telefono+'. '+form.mensaje; if(channel==='wa') window.open('https://wa.me/18492535700?text='+encodeURIComponent(msg),'_blank'); else window.location.href='mailto:kendermediagroup@gmail.com?subject='+encodeURIComponent('Cotización - '+(quoteCat||'General'))+'&body='+encodeURIComponent(msg); };
 return <div style={{background:'#070707',color:'#fff',fontFamily:'Inter,system-ui,sans-serif',minHeight:'100vh'}}>
  <header style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 5vw',position:'sticky',top:0,background:'rgba(7,7,7,.92)',zIndex:50,borderBottom:'1px solid #222'}}>
    <div style={{fontWeight:900,letterSpacing:2}}>KENDER <span style={{color:'#C08A5C'}}>MEDIA GROUP</span></div>
    <nav style={{display:'flex',gap:18,fontSize:13}}>{t.nav.map(n=><a key={n} href={'#'+n} style={{color:'#ddd',textDecoration:'none'}}>{n}</a>)}</nav>
    <div style={{display:'flex',gap:8}}><button onClick={()=>setLang('es')} style={{background:lang==='es'?'#C08A5C':'#222',color:'#fff',border:0,padding:'6px 12px',borderRadius:20}}>ES</button><button onClick={()=>setLang('en')} style={{background:lang==='en'?'#C08A5C':'#222',color:'#fff',border:0,padding:'6px 12px',borderRadius:20}}>EN</button></div>
  </header>
  <section style={{padding:'48px 5vw 24px',textAlign:'center'}}>
    <h1 style={{fontSize:'clamp(28px,5vw,56px)',lineHeight:1.05,maxWidth:900,margin:'0 auto'}}>{t.heroTitle}</h1>
    <p style={{color:'#bbb',maxWidth:640,margin:'16px auto'}}>{t.heroSub}</p>
    <a href="#Cotizar" style={{display:'inline-block',background:'#C08A5C',color:'#070707',fontWeight:800,padding:'14px 32px',borderRadius:30,textDecoration:'none'}}>{t.cta}</a>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:10,marginTop:32}}>
      {allPhotos.map((m,i)=><img key={m.id+i} src={m.thumb} alt="" style={{width:'100%',height:220,objectFit:'cover',objectPosition:'top',borderRadius:14}} loading="lazy" />)}
      {!allPhotos.length && <p style={{color:'#888'}}>{t.loading}</p>}
    </div>
  </section>
  <section id="Portafolio" style={{padding:'40px 5vw'}}>
    <div style={{display:'flex',gap:10,justifyContent:'center',marginBottom:24}}>
      <button onClick={()=>setTab('fotos')} style={{background:tab==='fotos'?'#C08A5C':'#1a1a1a',color:'#fff',border:0,padding:'10px 22px',borderRadius:20,fontWeight:700}}>{t.photos}</button>
      <button onClick={()=>setTab('videos')} style={{background:tab==='videos'?'#C08A5C':'#1a1a1a',color:'#fff',border:0,padding:'10px 22px',borderRadius:20,fontWeight:700}}>{t.videos}</button>
    </div>
    {err && <p style={{textAlign:'center',color:'#C08A5C'}}>{err}</p>}
    {!drive && !err && <p style={{textAlign:'center',color:'#888'}}>{t.loading}</p>}
    {cats.map(c=>{ const items=getItems(c.es); if(!items.length) return null; return <div key={c.es} style={{marginBottom:36}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h3 style={{fontSize:22}}>{lang==='es'?c.es:c.en} <span style={{color:'#C08A5C',fontSize:14}}>({items.length})</span></h3><button onClick={()=>{setQuoteCat(c.es);document.getElementById('Cotizar')?.scrollIntoView({behavior:'smooth'})}} style={{background:'transparent',border:'1px solid #C08A5C',color:'#C08A5C',padding:'8px 16px',borderRadius:20}}>{t.quote}</button></div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))',gap:12,marginTop:14}}>
        {items.map((m,idx)=> tab==='fotos' ? <img key={m.id} src={m.thumb} alt="" onClick={()=>setOpen({cat:c.es,idx})} style={{width:'100%',height:260,objectFit:'cover',objectPosition:'top',borderRadius:12,cursor:'zoom-in'}} loading="lazy"/> : <div key={m.id} style={{borderRadius:12,overflow:'hidden',background:'#111',aspectRatio:'16/9'}}><iframe src={m.previewUrl} style={{width:'100%',height:'100%',border:0}} allow="autoplay; fullscreen" allowFullScreen title={m.name}/></div>)}
      </div></div>; })}
  </section>
  <section id="Nosotros" style={{padding:'40px 5vw',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:32,alignItems:'center',background:'#0d0d0d'}}>
    <div><h2>{t.aboutTitle}</h2><p style={{color:'#bbb',lineHeight:1.7}}>{t.about}</p><p style={{color:'#C08A5C',fontWeight:700}}>Andy Batista Sanon — CEO & Fundador</p></div>
    <div style={{display:'flex',gap:16}}>{[['+9',lang==='es'?'Años':'Years'],['+250',lang==='es'?'Proyectos':'Projects'],['+100',lang==='es'?'Empresas confían':'Companies trust us']].map(s=><div key={s[0]} style={{textAlign:'center',flex:1,background:'#111',padding:20,borderRadius:14}}><div style={{fontSize:28,fontWeight:900,color:'#C08A5C'}}>{s[0]}</div><div style={{color:'#bbb',fontSize:13}}>{s[1]}</div></div>)}</div>
  </section>
  <section id="Reseñas" style={{padding:'40px 5vw'}}><h2 style={{textAlign:'center'}}>{t.reviewsTitle}</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:14,marginTop:20}}>{REVIEWS.map(r=><div key={r.n} style={{background:'#111',padding:18,borderRadius:14}}><div style={{color:'#C08A5C'}}>★★★★★</div><p style={{color:'#ddd',fontSize:14}}>{r.t}</p><b>{r.n}</b></div>)}</div></section>
  <section id="Cotizar" style={{padding:'40px 5vw',background:'#0d0d0d'}}>
    <h2 style={{textAlign:'center'}}>{t.cta}</h2>
    <div style={{maxWidth:560,margin:'20px auto',display:'grid',gap:12}}>
      <input placeholder={lang==='es'?'Nombre':'Name'} value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} style={{padding:12,borderRadius:10,border:'1px solid #333',background:'#111',color:'#fff'}}/>
      <input placeholder="Teléfono / Phone" value={form.telefono} onChange={e=>setForm({...form,telefono:e.target.value})} style={{padding:12,borderRadius:10,border:'1px solid #333',background:'#111',color:'#fff'}}/>
      <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} style={{padding:12,borderRadius:10,border:'1px solid #333',background:'#111',color:'#fff'}}/>
      <select value={quoteCat} onChange={e=>setQuoteCat(e.target.value)} style={{padding:12,borderRadius:10,border:'1px solid #333',background:'#111',color:'#fff'}}><option value="">{lang==='es'?'Categoría (opcional)':'Category (optional)'}</option>{[...PHOTO_CATS,...VIDEO_CATS].map(c=><option key={c.es} value={c.es}>{lang==='es'?c.es:c.en}</option>)}</select>
      <textarea placeholder={lang==='es'?'Cuéntanos sobre tu proyecto':'Tell us about your project'} value={form.mensaje} onChange={e=>setForm({...form,mensaje:e.target.value})} rows={4} style={{padding:12,borderRadius:10,border:'1px solid #333',background:'#111',color:'#fff'}}/>
      <div style={{display:'flex',gap:10}}><button onClick={()=>sendQuote('wa')} style={{flex:1,background:'#25D366',border:0,padding:14,borderRadius:10,fontWeight:800}}>WhatsApp</button><button onClick={()=>sendQuote('mail')} style={{flex:1,background:'#C08A5C',border:0,padding:14,borderRadius:10,fontWeight:800}}>Email</button></div>
      <p style={{textAlign:'center',color:'#888',fontSize:13}}>kendermediagroup@gmail.com • WhatsApp 849-253-5700 • Santo Domingo Este • @kendermediagroup</p>
    </div>
  </section>
  {open && (()=>{ const items=getItems(open.cat); const m=items[open.idx]; if(!m) return null; return <div onClick={()=>setOpen(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.92)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100,padding:20}}><img src={m.thumb.replace('w1200','w1600')} alt="" style={{maxWidth:'92vw',maxHeight:'88vh',objectFit:'contain',borderRadius:12}}/><button onClick={()=>setOpen(null)} style={{position:'absolute',top:16,right:16,background:'#C08A5C',border:0,padding:'8px 14px',borderRadius:20}}>X</button></div> })()}
  <footer style={{textAlign:'center',padding:20,color:'#777',fontSize:13}}>© 2026 Kender Media Group — Santo Domingo Este</footer>
</div>
}
