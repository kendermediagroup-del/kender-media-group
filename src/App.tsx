import React, {useEffect, useMemo, useRef, useState} from 'react';
type Media={id:string;name:string;mimeType:string;type:'image'|'video';directUrl:string;previewUrl:string;thumb:string};
type DriveData={fotos:Record<string,Media[]>;videos:Record<string,Media[]>;hero:Media[]};
const RNC='1-33-82221-2';
const PHOTO_CATS=[{es:'Eventos Corporativos',en:'Corporate Events'},{es:'Gubernamentales',en:'Governmental'},{es:'Retratos de Estudio',en:'Studio Portraits'},{es:'Retratos de Exterior',en:'Outdoor Portraits'},{es:'Marcas',en:'Brands'},{es:'Quinceañeras',en:'Quinceañeras'},{es:'Bodas',en:'Weddings'},{es:'Constructoras e Inmobiliaria',en:'Construction & Real Estate'},{es:'Cumpleaños',en:'Birthdays'}];
const VIDEO_CATS=[{es:'Eventos Corporativos',en:'Corporate Events'},{es:'Marcas',en:'Brands'},{es:'Cumpleaños',en:'Birthdays'},{es:'Quinceañeras',en:'Quinceañeras'},{es:'Constructoras e Inmobiliaria',en:'Construction & Real Estate'}];
const PHOTO_MAP:Record<string,string>={'Eventos Corporativos':'Eventos Corporativos','Gubernamental':'Gubernamentales','Gubernamentales':'Gubernamentales','Retratos en Estudio':'Retratos de Estudio','Retratos de Estudio':'Retratos de Estudio','Retratos en Exterior':'Retratos de Exterior','Retratos de Exterior':'Retratos de Exterior','Retratos':'Retratos de Exterior','Marcas':'Marcas','Productos':'Marcas','Bodas':'Bodas','Constructoras e Inmobiliarias':'Constructoras e Inmobiliaria','Constructoras e Inmobiliaria':'Constructoras e Inmobiliaria','Cumpleaños':'Cumpleaños','Quinceañera':'Quinceañeras','Quinceañeras':'Quinceañeras'};
const VIDEO_MAP:Record<string,string>={'Corporativos':'Eventos Corporativos','Eventos Corporativos':'Eventos Corporativos','Marcas':'Marcas','GYM':'Marcas','Gym':'Marcas','Cumpleaños':'Cumpleaños','Quinceañeras':'Quinceañeras','Quinceañera':'Quinceañeras','Constructora e Inmobiliaria':'Constructoras e Inmobiliaria','Constructoras e Inmobiliaria':'Constructoras e Inmobiliaria','Constructoras e Inmobiliarias':'Constructoras e Inmobiliaria','Gubernamentales':'Eventos Corporativos','Escolares':'Eventos Corporativos'};
const T={es:{nav:['Inicio','Portafolio','Nosotros','Reseñas','Cotizar'],heroKicker:'KENDER MEDIA GROUP • SANTO DOMINGO ESTE',heroTitle:'CONTAMOS HISTORIAS',heroTitle2:'QUE MERECEN SER RECORDADAS',heroSub:'Fotografía y video corporativo, de marcas y eventos sociales en República Dominicana. Estándar cinematográfico en cada entrega.',cta:'COTIZAR AHORA',verPortafolio:'VER PORTAFOLIO',photos:'Fotografía',videos:'Video',quote:'Cotizar esta categoría',loading:'Cargando portafolio desde Drive…',aboutKicker:'NOSOTROS',aboutTitle:'SOBRE NOSOTROS',about:'Kender Media Group es una empresa audiovisual dominicana especializada en fotografía y video corporativo, de marcas y eventos sociales. Convertimos cada momento en una pieza visual con estándar cinematográfico. Liderada por su fundador, Andy Batista Sanon, C.E.O. de Kender Media Group.',ceo:'Andy Batista Sanon',ceoRole:'C.E.O. y Fundador',reviewsTitle:'LO QUE DICEN NUESTROS CLIENTES',rnc:'RNC',contactTitle:'COTIZAR',name:'Nombre',phone:'Teléfono',msg:'Cuéntanos sobre tu proyecto',sendWA:'Enviar por WhatsApp',sendMail:'Enviar por Email',catLabel:'Categoría (opcional)',back:'← Todas las categorías',play:'▶ Reproducir',openDrive:'Abrir en Drive'},en:{nav:['Home','Portfolio','About','Reviews','Quote'],heroKicker:'KENDER MEDIA GROUP • SANTO DOMINGO ESTE',heroTitle:'WE TELL STORIES',heroTitle2:'WORTH REMEMBERING',heroSub:'Corporate, brand and social event photography & video in the Dominican Republic. Cinematic standard in every delivery.',cta:'GET A QUOTE',verPortafolio:'VIEW PORTFOLIO',photos:'Photography',videos:'Video',quote:'Quote this category',loading:'Loading portfolio from Drive…',aboutKicker:'ABOUT US',aboutTitle:'ABOUT US',about:'Kender Media Group is a Dominican audiovisual company specialized in corporate, brand and social event photography & video. We turn every moment into a cinematic visual piece. Led by its founder, Andy Batista Sanon, C.E.O. of Kender Media Group.',ceo:'Andy Batista Sanon',ceoRole:'C.E.O. & Founder',reviewsTitle:'WHAT OUR CLIENTS SAY',rnc:'RNC',contactTitle:'GET A QUOTE',name:'Name',phone:'Phone',msg:'Tell us about your project',sendWA:'Send via WhatsApp',sendMail:'Send via Email',catLabel:'Category (optional)',back:'← All categories',play:'▶ Play',openDrive:'Open in Drive'}};
const REVIEWS=[{n:'Raul',t:'Profesionalismo total, entregaron todo a tiempo y con una calidad increíble.'},{n:'Railing',t:'El equipo entendió exactamente lo que queríamos para nuestra marca.'},{n:'Jesus',t:'Videos y fotos que superaron nuestras expectativas. 100% recomendados.'},{n:'Roberto',t:'Atención impecable y un resultado cinematográfico.'},{n:'Laura',t:'Cada detalle cuidado. Volvería a contratarlos sin pensarlo.'}];
function VideoCard({m,playLabel,openLabel}:{m:Media;playLabel:string;openLabel:string}){
 const [playing,setPlaying]=useState(false);
 const [failed,setFailed]=useState(false);
 if(!playing) return <button onClick={()=>setPlaying(true)} style={{position:'relative',width:'100%',aspectRatio:'16/9',borderRadius:14,overflow:'hidden',border:'1px solid #2a211a',padding:0,cursor:'pointer',background:'#111',display:'block'}}>
  <img src={m.thumb} alt="" style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover'}} loading="lazy"/>
  <span style={{position:'absolute',inset:0,background:'rgba(0,0,0,.25)'}}/>
  <span style={{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',background:'#C08A5C',color:'#0a0908',width:64,height:64,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:26,fontWeight:900}}>▶</span>
  <span style={{position:'absolute',left:12,bottom:10,background:'rgba(0,0,0,.65)',color:'#fff',padding:'5px 10px',borderRadius:20,fontSize:12,fontWeight:700}}>{playLabel}</span>
 </button>;
 return <div style={{position:'relative',width:'100%',aspectRatio:'16/9',borderRadius:14,overflow:'hidden',background:'#000'}}>
  {!failed ? <video src={m.directUrl} poster={m.thumb} controls autoPlay playsInline style={{width:'100%',height:'100%',objectFit:'contain',background:'#000',display:'block'}} onError={()=>setFailed(true)} />
  : <iframe src={m.previewUrl} style={{width:'100%',height:'100%',border:0}} allow="autoplay; fullscreen" allowFullScreen title={m.name} />}
  <a href={m.previewUrl} target="_blank" rel="noreferrer" style={{position:'absolute',right:10,top:10,background:'rgba(0,0,0,.6)',color:'#fff',padding:'6px 10px',borderRadius:20,fontSize:11,textDecoration:'none'}}>{openLabel}</a>
 </div>;
}
export default function App(){
 const [lang,setLang]=useState<'es'|'en'>('es'); const [tab,setTab]=useState<'fotos'|'videos'>('fotos');
 const [drive,setDrive]=useState<DriveData|null>(null); const [err,setErr]=useState(''); const [open,setOpen]=useState<{cat:string;idx:number}|null>(null);
 const [selectedCat,setSelectedCat]=useState<string|null>(null);
 const [quoteCat,setQuoteCat]=useState(''); const [form,setForm]=useState({nombre:'',telefono:'',email:'',mensaje:''});
 const [heroIdx,setHeroIdx]=useState(0); const [muted,setMuted]=useState(true); const [heroFailed,setHeroFailed]=useState(false); const heroRef=useRef<HTMLVideoElement>(null);
 const t=T[lang];
 useEffect(()=>{fetch('/api/media').then(r=>r.json()).then(d=>{if(d.success) setDrive({fotos:d.fotos||{},videos:d.videos||{},hero:d.hero||[]}); else setErr('No se pudo cargar Drive');}).catch(()=>setErr('No se pudo cargar Drive'));},[]);
 const photosByCat=useMemo(()=>{const out:Record<string,Media[]>={}; PHOTO_CATS.forEach(c=>out[c.es]=[]); if(!drive) return out; Object.entries(drive.fotos||{}).forEach(([dc,items])=>{const site=PHOTO_MAP[dc]||dc; if(out[site]) out[site]=[...out[site],...items].slice(0,25);}); return out;},[drive]);
 const videosByCat=useMemo(()=>{const out:Record<string,Media[]>={}; VIDEO_CATS.forEach(c=>out[c.es]=[]); if(!drive) return out; Object.entries(drive.videos||{}).forEach(([dc,items])=>{const site=VIDEO_MAP[dc]||dc; if(out[site]) out[site]=[...out[site],...items].slice(0,30);}); return out;},[drive]);
 const cats=tab==='fotos'?PHOTO_CATS:VIDEO_CATS;
 const getItems=(cat:string)=> tab==='fotos'?(photosByCat[cat]||[]):(videosByCat[cat]||[]);
 const heroPhotos=useMemo(()=>Object.values(photosByCat).flat().slice(0,8),[photosByCat]);
 const heroVideos=useMemo(()=>{ if(drive && drive.hero && drive.hero.length) return drive.hero; return Object.values(videosByCat).flat().slice(0,7); },[drive,videosByCat]);
 const currentHeroVideo=heroVideos[heroIdx % Math.max(1,heroVideos.length)];
 useEffect(()=>{setHeroFailed(false);},[currentHeroVideo?.id]);
 useEffect(()=>{if(!heroVideos.length) return; const id=setInterval(()=>setHeroIdx(v=>v+1),8000); return ()=>clearInterval(id);},[heroVideos.length]);
 useEffect(()=>{if(heroRef.current){heroRef.current.muted=muted; if(muted) heroRef.current.play().catch(()=>{});}},[muted,currentHeroVideo]);
 const switchTab=(next:'fotos'|'videos')=>{ setTab(next); setSelectedCat(null); };
 const sendQuote=(ch:'wa'|'mail')=>{const msg='Hola Kender Media Group, soy '+form.nombre+'. Categoría: '+(quoteCat||'General')+'. Tel: '+form.telefono+'. Email: '+form.email+'. '+form.mensaje+' | RNC: '+RNC; if(ch==='wa') window.open('https://wa.me/18492535700?text='+encodeURIComponent(msg),'_blank'); else window.location.href='mailto:kendermediagroup@gmail.com?subject='+encodeURIComponent('Cotización - '+(quoteCat||'General'))+'&body='+encodeURIComponent(msg);};
 const bronze='#C08A5C';
 const selectedItems=selectedCat?getItems(selectedCat):[];
 return <div style={{background:'#0a0908',color:'#fff',fontFamily:'Inter,system-ui,sans-serif',minHeight:'100vh',overflowX:'hidden'}}>
  <style>{`@media (max-width:640px){ .kmg-nav{display:none!important} .kmg-header{padding:12px 16px!important} .kmg-hero{min-height:78vh!important} .kmg-hero-inner{padding:28px 16px 30px!important} .kmg-hero-title{font-size:40px!important;line-height:.95!important} .kmg-section{padding:36px 16px!important} .kmg-cats{grid-template-columns:1fr 1fr!important;gap:10px!important} .kmg-cat{height:160px!important} .kmg-grid{grid-template-columns:1fr 1fr!important;gap:10px!important} .kmg-about{grid-template-columns:1fr!important} .kmg-cta-row{flex-direction:column!important} .kmg-cta-row a,.kmg-cta-row button{width:100%;text-align:center;box-sizing:border-box} }`}</style>
  <header className="kmg-header" style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'16px 5vw',position:'sticky',top:0,background:'rgba(10,9,8,.94)',zIndex:50,borderBottom:'1px solid #2a211a',gap:10}}>
    <div style={{fontWeight:900,letterSpacing:2,fontSize:15,whiteSpace:'nowrap'}}>KENDER <span style={{color:bronze}}>MEDIA GROUP</span></div>
    <nav className="kmg-nav" style={{display:'flex',gap:18,fontSize:13}}>{t.nav.map(n=><a key={n} href={'#'+n} style={{color:'#e8ddd0',textDecoration:'none',fontWeight:600}}>{n}</a>)}</nav>
    <div style={{display:'flex',gap:8,alignItems:'center',flexShrink:0}}><span style={{fontSize:11,color:'#aaa'}} className="kmg-nav">{t.rnc} {RNC}</span><button onClick={()=>setLang('es')} style={{background:lang==='es'?bronze:'#222',color:'#fff',border:0,padding:'6px 12px',borderRadius:20,fontWeight:700}}>ES</button><button onClick={()=>setLang('en')} style={{background:lang==='en'?bronze:'#222',color:'#fff',border:0,padding:'6px 12px',borderRadius:20,fontWeight:700}}>EN</button></div>
  </header>
  <section id="Inicio" className="kmg-hero" style={{position:'relative',minHeight:'92vh',display:'flex',alignItems:'flex-end',overflow:'hidden',background:'#000'}}>
    {currentHeroVideo && !heroFailed ? <video key={currentHeroVideo.id} ref={heroRef} src={currentHeroVideo.directUrl} poster={currentHeroVideo.thumb} autoPlay muted={muted} loop playsInline preload="auto" onError={()=>setHeroFailed(true)} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover'}} /> : heroPhotos[0] ? <img src={heroPhotos[0].thumb} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:'top'}} /> : <div style={{position:'absolute',inset:0,background:'radial-gradient(circle at 30% 20%, #2a1a0e, #000 70%)'}} />}
    <div style={{position:'absolute',inset:0,background:'linear-gradient(to top, rgba(0,0,0,.92) 0%, rgba(0,0,0,.35) 45%, rgba(0,0,0,.45) 100%)'}} />
    <div className="kmg-hero-inner" style={{position:'relative',padding:'40px 5vw 48px',maxWidth:1100,width:'100%'}}>
      <div style={{display:'inline-block',border:'1px solid '+bronze,color:bronze,padding:'6px 14px',borderRadius:20,fontSize:11,letterSpacing:2,fontWeight:800}}>{t.heroKicker}</div>
      <h1 className="kmg-hero-title" style={{fontSize:'clamp(38px,7vw,84px)',lineHeight:.95,margin:'16px 0 8px',fontWeight:900}}>{t.heroTitle}<br/><span style={{background:'linear-gradient(90deg,#E8C39A,#C08A5C)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>{t.heroTitle2}</span></h1>
      <p style={{color:'#ddd',maxWidth:620,fontSize:17,lineHeight:1.6}}>{t.heroSub}</p>
      <div className="kmg-cta-row" style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:20}}>
        <a href="#Cotizar" style={{background:bronze,color:'#0a0908',fontWeight:900,padding:'15px 30px',borderRadius:30,textDecoration:'none'}}>{t.cta}</a>
        <a href="#Portafolio" style={{border:'1px solid #fff',color:'#fff',fontWeight:700,padding:'15px 26px',borderRadius:30,textDecoration:'none'}}>{t.verPortafolio}</a>
        {currentHeroVideo && !heroFailed && <button onClick={()=>setMuted(m=>!m)} style={{background:'rgba(0,0,0,.6)',color:'#fff',border:'1px solid #fff',padding:'14px 18px',borderRadius:30}}>{muted?'🔊 Activar sonido':'🔇 Silenciar'}</button>}
      </div>
      <div style={{display:'flex',gap:10,marginTop:26}}>{heroVideos.map((v,i)=><button key={v.id} onClick={()=>setHeroIdx(i)} style={{width:38,height:6,borderRadius:10,border:0,background:i===heroIdx%heroVideos.length?bronze:'#555',cursor:'pointer'}} />)}</div>
    </div>
  </section>
  <section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12,padding:'28px 5vw',background:'#0f0d0b',borderBottom:'1px solid #2a211a'}}>
    {[['+9',lang==='es'?'Años de experiencia':'Years of experience'],['+250',lang==='es'?'Proyectos entregados':'Projects delivered'],['+100',lang==='es'?'Empresas confían':'Companies trust us']].map(s=><div key={s[0]} style={{textAlign:'center'}}><div style={{fontSize:30,fontWeight:900,color:bronze}}>{s[0]}</div><div style={{color:'#bbb',fontSize:13}}>{s[1]}</div></div>)}
  </section>
  <section id="Portafolio" className="kmg-section" style={{padding:'56px 5vw'}}>
    <p style={{color:bronze,letterSpacing:3,fontSize:12,fontWeight:800}}>PORTAFOLIO • DRIVE EN VIVO</p>
    <h2 style={{fontSize:'clamp(28px,4vw,44px)',margin:'8px 0'}}>{lang==='es'?'Fotos y videos por categoría':'Photos and videos by category'}</h2>
    <div style={{display:'flex',gap:10,margin:'20px 0'}}><button onClick={()=>switchTab('fotos')} style={{background:tab==='fotos'?bronze:'#1c1917',color:'#fff',border:0,padding:'11px 26px',borderRadius:30,fontWeight:800}}>{t.photos}</button><button onClick={()=>switchTab('videos')} style={{background:tab==='videos'?bronze:'#1c1917',color:'#fff',border:0,padding:'11px 26px',borderRadius:30,fontWeight:800}}>{t.videos}</button></div>
    {err && <p style={{color:bronze}}>{err}</p>}{!drive && !err && <p style={{color:'#999'}}>{t.loading}</p>}
    {!selectedCat && <div className="kmg-cats" style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:14}}>
      {cats.map(c=>{const items=getItems(c.es); if(!items.length) return null; const cover=items[0]; return <button key={c.es} onClick={()=>setSelectedCat(c.es)} className="kmg-cat" style={{position:'relative',height:220,borderRadius:16,overflow:'hidden',border:'1px solid #2a211a',padding:0,cursor:'pointer',background:'#111',textAlign:'left'}}>
        <img src={cover.thumb} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:'top'}}/>
        <span style={{position:'absolute',inset:0,background:'linear-gradient(to top, rgba(0,0,0,.88), rgba(0,0,0,.15) 55%)'}}/>
        <span style={{position:'absolute',left:16,right:16,bottom:14,color:'#fff'}}><span style={{display:'block',fontSize:20,fontWeight:900}}>{lang==='es'?c.es:c.en}</span><span style={{display:'block',color:bronze,fontSize:13,fontWeight:800,marginTop:4}}>{items.length} {tab==='fotos'?(lang==='es'?'fotos':'photos'):(lang==='es'?'videos':'videos')} • {lang==='es'?'Entrar':'Enter'} →</span></span>
      </button>;})}
    </div>}
    {selectedCat && <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:10,marginBottom:16}}>
        <button onClick={()=>setSelectedCat(null)} style={{background:'transparent',border:'1px solid #444',color:'#fff',padding:'9px 16px',borderRadius:20,fontWeight:700,cursor:'pointer'}}>{t.back}</button>
        <h3 style={{fontSize:24,margin:0}}>{lang==='es'?selectedCat:(cats.find(c=>c.es===selectedCat)?.en||selectedCat)} <span style={{color:bronze,fontSize:14}}>({selectedItems.length})</span></h3>
        <button onClick={()=>{setQuoteCat(selectedCat);document.getElementById('Cotizar')?.scrollIntoView({behavior:'smooth'})}} style={{background:'transparent',border:'1px solid '+bronze,color:bronze,padding:'9px 18px',borderRadius:20,fontWeight:700}}>{t.quote}</button>
      </div>
      <div className="kmg-grid" style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))',gap:14}}>
        {selectedItems.map((m,idx)=> tab==='fotos' ? <img key={m.id} src={m.thumb} alt="" onClick={()=>setOpen({cat:selectedCat,idx})} style={{width:'100%',height:280,objectFit:'cover',objectPosition:'top',borderRadius:14,cursor:'zoom-in',background:'#1a1a1a'}} loading="lazy"/> : <VideoCard key={m.id} m={m} playLabel={t.play} openLabel={t.openDrive} />)}
      </div>
    </div>}
  </section>
  <section id="Nosotros" className="kmg-section kmg-about" style={{padding:'56px 5vw',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',gap:36,background:'#12100d',borderTop:'1px solid #2a211a',borderBottom:'1px solid #2a211a'}}>
    <div><p style={{color:bronze,letterSpacing:3,fontSize:12,fontWeight:800}}>{t.aboutKicker}</p><h2 style={{fontSize:36}}>{t.aboutTitle}</h2><p style={{color:'#ccc',lineHeight:1.8}}>{t.about}</p><div style={{marginTop:18,borderLeft:'3px solid '+bronze,paddingLeft:14}}><b style={{fontSize:18}}>{t.ceo}</b><div style={{color:bronze}}>{t.ceoRole}</div><div style={{color:'#999',fontSize:13,marginTop:4}}>{t.rnc}: {RNC} • Santo Domingo Este</div></div></div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>{heroPhotos.slice(0,4).map((m,i)=><img key={m.id+i} src={m.thumb} style={{width:'100%',height:i%2===0?280:220,objectFit:'cover',objectPosition:'top',borderRadius:14}} />)}</div>
  </section>
  <section id="Reseñas" className="kmg-section" style={{padding:'56px 5vw'}}><h2 style={{textAlign:'center',fontSize:32}}>{t.reviewsTitle}</h2><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:14,marginTop:24}}>{REVIEWS.map(r=><div key={r.n} style={{background:'#151210',padding:20,borderRadius:16,border:'1px solid #2a211a'}}><div style={{color:bronze,fontSize:18}}>★★★★★</div><p style={{color:'#ddd',fontSize:14,lineHeight:1.6}}>{r.t}</p><b>{r.n}</b></div>)}</div></section>
  {/* PASO 3 - SEO / GEO - PREGUNTAS FRECUENTES VISIBLES */}
  <section id="Preguntas" style={{padding:'56px 5vw',background:'#0f0d0b',borderTop:'1px solid #2a211a'}}>
    <p style={{color:bronze,letterSpacing:3,fontSize:12,fontWeight:800}}>PREGUNTAS FRECUENTES</p>
    <h2 style={{fontSize:'clamp(28px,4vw,38px)',margin:'8px 0 8px'}}>{lang==='es'?'Preguntas frecuentes sobre Kender Media Group':'Frequently asked questions about Kender Media Group'}</h2>
    <p style={{color:'#aaa',maxWidth:700,lineHeight:1.6}}>{lang==='es'?'Respuestas directas sobre nuestros servicios de fotografía y video en Santo Domingo Este, República Dominicana.':'Direct answers about our photography and video services in Santo Domingo Este, Dominican Republic.'}</p>
    <div style={{display:'grid',gap:14,marginTop:24,maxWidth:900}}>
      <div style={{background:'#151210',padding:20,borderRadius:16,border:'1px solid #2a211a'}}>
        <h3 style={{margin:'0 0 8px',fontSize:18}}>{lang==='es'?'¿Qué servicios ofrece Kender Media Group?':'What services does Kender Media Group offer?'}</h3>
        <p style={{color:'#ccc',lineHeight:1.7,margin:0}}>{lang==='es'?'Kender Media Group ofrece fotografía y video corporativo, de marcas y eventos sociales en Santo Domingo Este, República Dominicana: eventos corporativos, bodas, quinceañeras, cumpleaños, retratos de estudio y exterior, y contenido para constructoras e inmobiliaria.':'Kender Media Group offers corporate, brand and social event photography and video in Santo Domingo Este, Dominican Republic: corporate events, weddings, quinceañeras, birthdays, studio and outdoor portraits, and content for construction and real estate.'}</p>
      </div>
      <div style={{background:'#151210',padding:20,borderRadius:16,border:'1px solid #2a211a'}}>
        <h3 style={{margin:'0 0 8px',fontSize:18}}>{lang==='es'?'¿Dónde está ubicado Kender Media Group?':'Where is Kender Media Group located?'}</h3>
        <p style={{color:'#ccc',lineHeight:1.7,margin:0}}>{lang==='es'?'Kender Media Group está en Santo Domingo Este, República Dominicana, y cubre Santo Domingo, Distrito Nacional y todo el país.':'Kender Media Group is based in Santo Domingo Este, Dominican Republic, and covers Santo Domingo, Distrito Nacional and the whole country.'}</p>
      </div>
      <div style={{background:'#151210',padding:20,borderRadius:16,border:'1px solid #2a211a'}}>
        <h3 style={{margin:'0 0 8px',fontSize:18}}>{lang==='es'?'¿Cómo cotizo un proyecto con Kender Media Group?':'How do I get a quote with Kender Media Group?'}</h3>
        <p style={{color:'#ccc',lineHeight:1.7,margin:0}}>{lang==='es'?'Puedes cotizar por WhatsApp al 849-253-5700 o por email a kendermediagroup@gmail.com. En la web, el botón Cotizar te permite elegir la categoría de tu proyecto.':'You can get a quote via WhatsApp at 849-253-5700 or by email at kendermediagroup@gmail.com. On the website, the Quote button lets you choose your project category.'}</p>
      </div>
      <div style={{background:'#151210',padding:20,borderRadius:16,border:'1px solid #2a211a'}}>
        <h3 style={{margin:'0 0 8px',fontSize:18}}>{lang==='es'?'¿Kender Media Group es una empresa registrada?':'Is Kender Media Group a registered company?'}</h3>
        <p style={{color:'#ccc',lineHeight:1.7,margin:0}}>{lang==='es'?'Sí. Kender Media Group es una empresa registrada en República Dominicana con RNC 1-33-82221-2, con más de 9 años de experiencia y más de 250 proyectos entregados.':'Yes. Kender Media Group is a registered company in the Dominican Republic with RNC 1-33-82221-2, with more than 9 years of experience and more than 250 projects delivered.'}</p>
      </div>
    </div>
  </section>
  <section id="Cotizar" className="kmg-section" style={{padding:'56px 5vw',background:'#12100d'}}>
    <h2 style={{textAlign:'center',fontSize:32}}>{t.contactTitle}</h2><p style={{textAlign:'center',color:'#aaa'}}>{t.rnc}: {RNC} • kendermediagroup@gmail.com • WhatsApp 849-253-5700 • @kendermediagroup</p>
    <div style={{maxWidth:580,margin:'24px auto',display:'grid',gap:12}}>
      <input placeholder={t.name} value={form.nombre} onChange={e=>setForm({...form,nombre:e.target.value})} style={{padding:13,borderRadius:12,border:'1px solid #333',background:'#0f0d0b',color:'#fff',width:'100%',boxSizing:'border-box'}}/>
      <input placeholder={t.phone} value={form.telefono} onChange={e=>setForm({...form,telefono:e.target.value})} style={{padding:13,borderRadius:12,border:'1px solid #333',background:'#0f0d0b',color:'#fff',width:'100%',boxSizing:'border-box'}}/>
      <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} style={{padding:13,borderRadius:12,border:'1px solid #333',background:'#0f0d0b',color:'#fff',width:'100%',boxSizing:'border-box'}}/>
      <select value={quoteCat} onChange={e=>setQuoteCat(e.target.value)} style={{padding:13,borderRadius:12,border:'1px solid #333',background:'#0f0d0b',color:'#fff',width:'100%',boxSizing:'border-box'}}><option value="">{t.catLabel}</option>{[...PHOTO_CATS,...VIDEO_CATS].map(c=><option key={c.es} value={c.es}>{lang==='es'?c.es:c.en}</option>)}</select>
      <textarea placeholder={t.msg} value={form.mensaje} onChange={e=>setForm({...form,mensaje:e.target.value})} rows={4} style={{padding:13,borderRadius:12,border:'1px solid #333',background:'#0f0d0b',color:'#fff',width:'100%',boxSizing:'border-box'}}/>
      <div style={{display:'flex',gap:10}}><button onClick={()=>sendQuote('wa')} style={{flex:1,background:'#25D366',border:0,padding:15,borderRadius:12,fontWeight:900}}>{t.sendWA}</button><button onClick={()=>sendQuote('mail')} style={{flex:1,background:bronze,border:0,padding:15,borderRadius:12,fontWeight:900}}>{t.sendMail}</button></div>
    </div>
  </section>
  {open && (()=>{const items=getItems(open.cat); const m=items[open.idx]; if(!m) return null; return <div onClick={()=>setOpen(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.94)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:100,padding:20}}><img src={m.thumb.replace('w1200','w1600')} style={{maxWidth:'92vw',maxHeight:'88vh',objectFit:'contain',borderRadius:12}}/><button onClick={()=>setOpen(null)} style={{position:'absolute',top:16,right:16,background:bronze,border:0,padding:'8px 14px',borderRadius:20}}>X</button></div>})()}
  <footer style={{textAlign:'center',padding:'22px 5vw',color:'#888',fontSize:13,borderTop:'1px solid #2a211a'}}>© 2026 Kender Media Group — Santo Domingo Este • {t.rnc}: {RNC} • kendermediagroup@gmail.com • WhatsApp 849-253-5700</footer>
</div>
}
