import {useEffect,useRef,useState} from 'react';
import {getProgress,saveProgress} from '../api/engagement';
export function usePlaybackProgress(id:string|undefined,email:string|undefined){
  const [resume,setResume]=useState(0);
  const scope=useRef<{active:boolean;ready:boolean;blocked:boolean;last:number;queue:Promise<unknown>}|null>(null);
  useEffect(()=>{
    const current={active:true,ready:false,blocked:false,last:0,queue:Promise.resolve() as Promise<unknown>};
    scope.current=current;setResume(0);
    if(id&&email)getProgress(id).then(({data})=>{
      if(!current.active)return;
      current.ready=true;current.blocked=data.seconds>=5;setResume(current.blocked?data.seconds:0);
    }).catch(()=>{/* Never overwrite a position after a failed read. */});
    return()=>{current.active=false;};
  },[id,email]);
  function record(seconds:number,force=false){
    const current=scope.current;
    if(!id||!email||!current?.ready||current.blocked||!Number.isFinite(seconds))return;
    if(!force&&Date.now()-current.last<10000)return;
    current.last=Date.now();
    const value=Math.min(604800,Math.max(0,Math.floor(seconds)));
    current.queue=current.queue.catch(()=>{}).then(()=>{if(current.active)return saveProgress(id,value);}).catch(()=>{});
  }
  function choose(video:HTMLVideoElement|null,restore:boolean){
    if(!video||!scope.current)return;
    if(restore){if(!Number.isFinite(video.duration)||video.duration<=0)return;video.currentTime=Math.min(resume,Math.max(0,video.duration-1));}
    else video.currentTime=0;
    scope.current.blocked=false;setResume(0);record(video.currentTime,true);
  }
  return {resume,record,choose};
}
