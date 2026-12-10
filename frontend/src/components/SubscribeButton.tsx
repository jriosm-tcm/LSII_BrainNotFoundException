import {useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {getSubscription,setSubscription} from '../api/engagement';
import type {Subscription} from '../api/engagement';
import {useAuth} from '../auth/AuthContext';
import {useLanguage} from '../i18n/LanguageContext';
export function SubscribeButton({handle}:{handle:string}){
  const {auth}=useAuth();const {t}=useLanguage();const location=useLocation();
  const [state,setState]=useState<Subscription|null>(null);
  const [pending,setPending]=useState(false);const [error,setError]=useState(false);
  useEffect(()=>{
    let active=true;setState(null);setError(false);
    if(auth)getSubscription(handle).then(r=>{if(active)setState(r.data);}).catch(()=>{if(active)setError(true);});
    return()=>{active=false;};
  },[handle,auth?.email]);
  async function toggle(){
    if(!state||pending)return;setPending(true);setError(false);
    try{setState((await setSubscription(handle,!state.subscribed)).data);}catch{setError(true);}finally{setPending(false);}
  }
  if(!auth)return <Link className="engagement-link" to="/login" state={{from:location.pathname}}>{t('Log in to subscribe')}</Link>;
  if(!state?.canSubscribe)return error?<small role="status">{t('Subscription unavailable.')}</small>:null;
  return <span className="subscription-control"><button className="engagement-button" type="button" disabled={pending} aria-pressed={state.subscribed} onClick={toggle}>{t(state.subscribed?'Unsubscribe':'Subscribe')}</button>{error&&<small role="status">{t('Subscription unavailable.')}</small>}</span>;
}
