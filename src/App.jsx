import { useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, updateProfile
} from 'firebase/auth';
import {
  addDoc, collection, doc, getDoc, onSnapshot, orderBy, query, serverTimestamp,
  setDoc, updateDoc, increment, where, limit
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { auth, db, storage, firebaseReady } from './firebase';
import {
  Compass, Home, PlusSquare, UserRound, Search, Heart, MessageCircle,
  Volume2, VolumeX, LogOut, X, Play, LoaderCircle, Video, Settings2
} from 'lucide-react';

const stamp = (value) => value?.toDate ? value.toDate().toLocaleDateString('pt-BR') : 'agora';
function AuthScreen() {
  const [mode,setMode] = useState('login');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [name,setName] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      if (mode === 'signup') {
        const result = await createUserWithEmailAndPassword(auth,email,password);
        await updateProfile(result.user,{displayName:name.trim()});
        await setDoc(doc(db,'users',result.user.uid),{
          uid:result.user.uid, displayName:name.trim(), username:name.trim().toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,20),
          bio:'', photoURL:'', createdAt:serverTimestamp()
        });
      } else await signInWithEmailAndPassword(auth,email,password);
    } catch (err) { setError(authMessage(err.code)); } finally { setBusy(false); }
  }
  return <main className="auth-page"><section className="auth-card">
    <a className="brand brand-auth" href="#"><span className="brand-mark">s</span>snippy</a>
    <p className="eyebrow">VÍDEOS CURTOS. IDEIAS GRANDES.</p><h1>{mode==='login'?'Entre no seu mundo.':'Crie sua conta.'}</h1>
    <p className="muted">Assista, publique e encontre novas histórias.</p>
    <form onSubmit={submit} className="auth-form">
      {mode==='signup' && <label>Nome<input value={name} onChange={e=>setName(e.target.value)} required minLength="2" autoComplete="name" /></label>}
      <label>E-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" /></label>
      <label>Senha<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength="6" autoComplete={mode==='login'?'current-password':'new-password'} /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary full" disabled={busy}>{busy?<LoaderCircle className="spin" size={18}/>:null}{mode==='login'?'Entrar':'Criar conta'}</button>
    </form>
    <p className="switch-auth">{mode==='login'?'Ainda não tem uma conta?':'Já tem uma conta?'} <button onClick={()=>{setMode(mode==='login'?'signup':'login');setError('')}}>{mode==='login'?'Cadastre-se':'Entrar'}</button></p>
  </section></main>;
}
function authMessage(code='') {
  return ({'auth/invalid-credential':'E-mail ou senha incorretos.','auth/email-already-in-use':'Este e-mail já está cadastrado.','auth/weak-password':'Use uma senha com pelo menos 6 caracteres.','auth/invalid-email':'Digite um e-mail válido.','auth/too-many-requests':'Muitas tentativas. Aguarde e tente novamente.'})[code] || 'Não foi possível concluir. Confira os dados e tente novamente.';
}
function Empty({title,body}) { return <div className="empty"><span className="empty-icon"><Video size={25}/></span><h3>{title}</h3><p>{body}</p></div>; }

export default function App() {
  const [user,setUser] = useState(null);
  const [profile,setProfile] = useState(null);
  const [videos,setVideos] = useState([]);
  const [tab,setTab] = useState('feed');
  const [search,setSearch] = useState('');
  const [people,setPeople] = useState([]);
  const [uploadOpen,setUploadOpen] = useState(false);
  const [caption,setCaption] = useState('');
  const [file,setFile] = useState(null);
  const [progress,setProgress] = useState(0);
  const [uploading,setUploading] = useState(false);
  const [notice,setNotice] = useState('');
  const [muted,setMuted] = useState(true);
  const [editing,setEditing] = useState(false);
  const [bio,setBio] = useState('');
  const inputRef = useRef(null);
  useEffect(()=>onAuthStateChanged(auth,async current=>{
    setUser(current);
    if(current) {
      const snap=await getDoc(doc(db,'users',current.uid));
      setProfile(snap.exists()?snap.data():{uid:current.uid,displayName:current.displayName||'Pessoa',photoURL:current.photoURL||''});
    } else setProfile(null);
  }),[]);
  useEffect(()=>{
    if(!user)return;
    const q=query(collection(db,'videos'),orderBy('createdAt','desc'),limit(60));
    return onSnapshot(q,s=>setVideos(s.docs.map(d=>({id:d.id,...d.data()}))),()=>setNotice('Não foi possível carregar os vídeos.'));
  },[user]);
  useEffect(()=>{
    if(!user || tab!=='search')return;
    const q=query(collection(db,'users'),limit(100));
    return onSnapshot(q,s=>setPeople(s.docs.map(d=>d.data()).filter(p=>p.uid!==user.uid)));
  },[user,tab]);
  if(!firebaseReady) return <main className="setup-page"><div className="setup-box"><span className="brand-mark">s</span><h1>Configure o Snippy</h1><p>Adicione as seis variáveis do Firebase em <code>.env.local</code>. Veja o README para ativar Authentication, Firestore e Storage.</p><p className="muted">Nenhum dado ou conta de demonstração foi criado.</p></div></main>;
  if(!user)return <AuthScreen/>;
  const mine=videos.filter(v=>v.uid===user.uid);
  const visible=tab==='profile'?mine:videos;
  const matches=people.filter(p=>(p.displayName||'').toLowerCase().includes(search.toLowerCase())||(p.username||'').toLowerCase().includes(search.toLowerCase()));
  async function publish(e) {
    e.preventDefault(); if(!file||!caption.trim())return;
    setUploading(true);setProgress(0);
    try {
      const path=`videos/${user.uid}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
      const task=uploadBytesResumable(ref(storage,path),file,{contentType:file.type});
      const url=await new Promise((resolve,reject)=>task.on('state_changed',s=>setProgress(Math.round(s.bytesTransferred/s.totalBytes*100)),reject,async()=>resolve(await getDownloadURL(task.snapshot.ref))));
      await addDoc(collection(db,'videos'),{uid:user.uid,displayName:profile?.displayName||user.displayName||'Pessoa',username:profile?.username||'',photoURL:profile?.photoURL||'',videoURL:url,storagePath:path,caption:caption.trim(),likes:0,createdAt:serverTimestamp()});
      setUploadOpen(false);setCaption('');setFile(null);setNotice('Vídeo publicado.');
    } catch {setNotice('Falha ao publicar. Confira as regras do Firebase e tente novamente.');}
    finally{setUploading(false);}
  }
  async function like(v) { try { await updateDoc(doc(db,'videos',v.id),{likes:increment(1)}); } catch {setNotice('Não foi possível curtir este vídeo.');} }
  async function saveProfile(e) {e.preventDefault();try{await updateDoc(doc(db,'users',user.uid),{bio:bio.trim()});setProfile({...profile,bio:bio.trim()});setEditing(false);}catch{setNotice('Não foi possível salvar o perfil.');} }
  async function logout(){await signOut(auth);}
  return <div className="app-shell">
    <aside className="sidebar"><a className="brand" href="#" onClick={()=>setTab('feed')}><span className="brand-mark">s</span>snippy</a>
      <nav><button className={tab==='feed'?'active':''} onClick={()=>setTab('feed')}><Home/> <span>Início</span></button><button className={tab==='search'?'active':''} onClick={()=>setTab('search')}><Compass/><span>Descobrir</span></button><button onClick={()=>setUploadOpen(true)}><PlusSquare/><span>Publicar</span></button><button className={tab==='profile'?'active':''} onClick={()=>setTab('profile')}><UserRound/><span>Perfil</span></button></nav>
      <button className="logout" onClick={logout}><LogOut/><span>Sair</span></button>
    </aside>
    <main className="main-content"><header className="topbar"><a className="brand mobile-brand" href="#"><span className="brand-mark">s</span>snippy</a><span className="top-label">{tab==='feed'?'Para você':tab==='search'?'Descobrir':'Seu perfil'}</span><button className="avatar" onClick={()=>setTab('profile')}>{(profile?.displayName||'S').slice(0,1).toUpperCase()}</button></header>
      {notice&&<div className="notice" onClick={()=>setNotice('')}>{notice}<button><X size={15}/></button></div>}
      {tab==='search'&&<section className="discover"><h1>Descobrir</h1><div className="search-box"><Search/><input placeholder="Buscar pessoas pelo nome ou @usuário" value={search} onChange={e=>setSearch(e.target.value)}/></div><div className="people-list">{matches.map(p=><div className="person" key={p.uid}><div className="avatar">{(p.displayName||'S').slice(0,1).toUpperCase()}</div><div><strong>{p.displayName||'Pessoa'}</strong><p>@{p.username||'snippy'}</p></div></div>)}</div></section>}
      {tab==='profile'&&<section className="profile-head"><div className="profile-avatar">{(profile?.displayName||'S').slice(0,1).toUpperCase()}</div><div className="profile-info"><h1>{profile?.displayName||user.displayName||'Seu perfil'}</h1><p>@{profile?.username||'snippy'}</p><p>{profile?.bio||'Compartilhe um pouco sobre você.'}</p><div className="profile-stats"><strong>{mine.length} <span>vídeos</span></strong></div><button className="outline small" onClick={()=>{setBio(profile?.bio||'');setEditing(true)}}><Settings2 size={15}/> Editar perfil</button></div></section>}
      {editing&&<form className="edit-form" onSubmit={saveProfile}><label>Bio<textarea maxLength="120" value={bio} onChange={e=>setBio(e.target.value)}/></label><button className="primary">Salvar</button><button type="button" className="outline" onClick={()=>setEditing(false)}>Cancelar</button></form>}
      {tab!=='search'&&<section className="feed-wrap">{tab==='feed'&&<div className="section-heading"><div><p className="eyebrow">SEU PRÓXIMO VÍDEO FAVORITO</p><h1>Para você</h1></div><button className="outline" onClick={()=>setMuted(!muted)}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>} Som</button></div>}
        {visible.length===0?<Empty title={tab==='profile'?'Seu perfil começa aqui':'Ainda não há vídeos'} body={tab==='profile'?'Publique seu primeiro vídeo e ele aparecerá aqui.':'Quando alguém publicar, os vídeos aparecerão aqui. Seja a primeira pessoa a publicar.'}/>:<div className="video-grid">{visible.map(v=><article className="video-card" key={v.id}><video src={v.videoURL} controls playsInline muted={muted} preload="metadata"/><div className="video-meta"><div className="creator"><span className="mini-avatar">{(v.displayName||'S').slice(0,1).toUpperCase()}</span><strong>{v.displayName||'Pessoa'}</strong></div><p>{v.caption}</p><button className="like-button" onClick={()=>like(v)}><Heart size={17}/>{v.likes||0}</button></div></article>)}</div>}
      </section>}
    </main>
    <nav className="mobile-nav"><button onClick={()=>setTab('feed')}><Home/></button><button onClick={()=>setTab('search')}><Search/></button><button onClick={()=>setUploadOpen(true)}><PlusSquare/></button><button onClick={()=>setTab('profile')}><UserRound/></button></nav>
    {uploadOpen&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setUploadOpen(false)}><section className="modal"><div className="modal-title"><h2>Novo vídeo</h2><button className="icon-button" onClick={()=>setUploadOpen(false)}><X/></button></div><form onSubmit={publish}><label className="upload-drop"><input ref={inputRef} type="file" accept="video/mp4,video/webm,video/quicktime" onChange={e=>setFile(e.target.files?.[0]||null)} hidden/><Video size={30}/><strong>{file?file.name:'Escolher vídeo'}</strong><span>MP4, WebM ou MOV</span><button type="button" className="outline small" onClick={()=>inputRef.current?.click()}>Selecionar arquivo</button></label><label>Legenda<textarea value={caption} onChange={e=>setCaption(e.target.value)} maxLength="2200" placeholder="Escreva uma legenda..." required/></label>{uploading&&<div className="progress"><div style={{width:progress+'%'}}/></div>}<button className="primary full" disabled={uploading||!file||!caption.trim()}>{uploading?'Publicando…':'Publicar vídeo'}</button></form></section></div>}
  </div>;
}