import {useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {LanguageContext,translate} from './LanguageContext';
import type {Language} from './LanguageContext';
const KEY='protube.language';
function readLanguage():Language {
  try {const value=localStorage.getItem(KEY);return value==='es'||value==='ca'?value:'en';}catch{return 'en';}
}
export function LanguageProvider({children}:{children:ReactNode}){
  const [language,setValue]=useState<Language>(readLanguage);
  useEffect(()=>{const previous=document.documentElement.lang;document.documentElement.lang=language;return()=>{document.documentElement.lang=previous;};},[language]);
  function setLanguage(next:Language){setValue(next);try{localStorage.setItem(KEY,next);}catch{/* Preference remains in memory. */}}
  return <LanguageContext.Provider value={{language,setLanguage,t:key=>translate(language,key)}}>{children}</LanguageContext.Provider>;
}
