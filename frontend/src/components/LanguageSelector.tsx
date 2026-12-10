import {useLanguage} from '../i18n/LanguageContext';
import type {Language} from '../i18n/LanguageContext';
export function LanguageSelector(){
  const {language,setLanguage}=useLanguage();
  return <select className="language-selector" aria-label="Language" value={language} onChange={event=>setLanguage(event.target.value as Language)}>
    <option value="en">English</option><option value="es">Español</option><option value="ca">Català</option>
  </select>;
}
