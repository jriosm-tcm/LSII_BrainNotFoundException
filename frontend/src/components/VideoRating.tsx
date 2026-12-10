import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {getRating,rateVideo} from '../api/engagement';
import type {Rating} from '../api/engagement';
import {useLanguage} from '../i18n/LanguageContext';
export function VideoRating({id,email}:{id:string;email?:string}){
  const {t,language}=useLanguage();
  const [rating,setRating]=useState<Rating|null>(null);
  const [error,setError]=useState(false);
  const [pending,setPending]=useState(false);
  useEffect(()=>{
    let active=true;setRating(null);setError(false);
    getRating(id).then(r=>{if(active)setRating(r.data);}).catch(()=>{if(active)setError(true);});
    return()=>{active=false;};
  },[id,email]);
  async function rate(stars:number){
    if(pending||!email)return;
    setPending(true);setError(false);
    try{setRating((await rateVideo(id,stars)).data);}catch{setError(true);}finally{setPending(false);}
  }
  return <section className="engagement-panel" aria-label={t('Video rating')}>
    <strong>{t('Video rating')}</strong>
    {rating&&<p>{rating.average.toLocaleString(language,{maximumFractionDigits:1,minimumFractionDigits:1})}/5 · {rating.count} {t('ratings')}</p>}
    {email&&rating&&<div className="rating-stars" role="group" aria-label={t('Rate this video')}>
      {[1,2,3,4,5].map(stars=><button key={stars} type="button" disabled={pending} aria-label={t('Rate')+' '+stars+'/5'} aria-pressed={rating.ownRating===stars} onClick={()=>rate(stars)}>{stars<=rating.ownRating?'★':'☆'}</button>)}
    </div>}
    {!email&&<Link to="/login" state={{from:'/watch/'+encodeURIComponent(id)}}>{t('Log in to rate')}</Link>}
    {error&&<p role="status">{t('Could not load or save your rating.')}</p>}
  </section>;
}
