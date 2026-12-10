import {useEffect,useState} from 'react';
import {useOutletContext} from 'react-router-dom';
import {getHistory,getSubscriptions} from '../api/engagement';
import {getVideos} from '../api/videos';
import type {Auth,Video} from '../types';
import {CatalogGrid} from '../components/CatalogGrid';
import {useVideoNavigation} from '../hooks/useVideoNavigation';
import {useLanguage} from '../i18n/LanguageContext';
export function EngagementPage({mode}:{mode:'history'|'subscriptions'}){
  const {auth}=useOutletContext<{auth:Auth}>();const {t}=useLanguage();
  const [videos,setVideos]=useState<Video[]>([]);const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');const openVideo=useVideoNavigation();
  useEffect(()=>{
    let active=true;setStatus('loading');setVideos([]);
    const request=mode==='history'?Promise.all([getHistory(),getVideos()]).then(([history,catalog])=>{
      const byId=new Map(catalog.data.map(v=>[v.id,v]));return history.data.map(h=>byId.get(h.videoId)).filter((v):v is Video=>Boolean(v));
    }):Promise.all([getSubscriptions(),getVideos()]).then(([subscriptions,catalog])=>{
      const handles=new Set(subscriptions.data.map(h=>h.toLowerCase()));return catalog.data.filter(v=>handles.has(v.channel.toLowerCase()));
    });
    request.then(value=>{if(active){setVideos(value);setStatus('ready');}}).catch(()=>{if(active)setStatus('error');});
    return()=>{active=false;};
  },[mode,auth.email]);
  return <section className="dashboard-page"><h1>{t(mode==='history'?'Watch history':'Subscriptions')}</h1>
    <p className="dashboard-subtitle">{t(mode==='history'?'Revisit videos you have watched.':'Videos from creators you subscribe to.')}</p>
    {status==='loading'&&<p role="status">{t('Loading videos...')}</p>}
    {status==='error'&&<p role="alert">{t('Could not load videos.')}</p>}
    {status==='ready'&&videos.length===0&&<p className="empty-state">{t('No videos yet.')}</p>}
    {status==='ready'&&<CatalogGrid videos={videos} onWatch={openVideo}/>}
  </section>;
}
