import {createContext,useContext} from 'react';
export type Language='en'|'es'|'ca';
const dictionary:Record<string,[string,string]>={
  "Home": [
    "Inicio",
    "Inici"
  ],
  "My profile": [
    "Mi perfil",
    "El meu perfil"
  ],
  "Upload video": [
    "Subir vídeo",
    "Pujar vídeo"
  ],
  "My videos": [
    "Mis vídeos",
    "Els meus vídeos"
  ],
  "My video lists": [
    "Mis listas de vídeos",
    "Les meves llistes de vídeos"
  ],
  "DISCOVER": [
    "DESCUBRIR",
    "DESCOBRIR"
  ],
  "YOUR SPACE": [
    "TU ESPACIO",
    "EL TEU ESPAI"
  ],
  "Watch history": [
    "Historial de reproducción",
    "Historial de reproducció"
  ],
  "Subscriptions": [
    "Suscripciones",
    "Subscripcions"
  ],
  "Search videos": [
    "Buscar vídeos",
    "Cercar vídeos"
  ],
  "Search titles, descriptions, tags...": [
    "Buscar títulos, descripciones, etiquetas...",
    "Cercar títols, descripcions, etiquetes..."
  ],
  "My account": [
    "Mi cuenta",
    "El meu compte"
  ],
  "Log in / Sign up": [
    "Entrar / Registrarse",
    "Entrar / Registrar-se"
  ],
  "Log out": [
    "Cerrar sesión",
    "Tancar sessió"
  ],
  "Explore videos": [
    "Explorar vídeos",
    "Explorar vídeos"
  ],
  "Watch what creators are sharing.": [
    "Mira lo que comparten los creadores.",
    "Mira el que comparteixen els creadors."
  ],
  "Latest uploads": [
    "Últimas subidas",
    "Últimes pujades"
  ],
  "Loading videos...": [
    "Cargando vídeos...",
    "Carregant vídeos..."
  ],
  "No videos yet. Upload your first video to get started.": [
    "Aún no hay vídeos. Sube el primero para empezar.",
    "Encara no hi ha vídeos. Puja el primer per començar."
  ],
  "No videos match your search. Try a different term.": [
    "No hay vídeos que coincidan. Prueba otro término.",
    "No hi ha vídeos que coincideixin. Prova un altre terme."
  ],
  "Previous": [
    "Anterior",
    "Anterior"
  ],
  "Next": [
    "Siguiente",
    "Següent"
  ],
  "video": [
    "vídeo",
    "vídeo"
  ],
  "videos": [
    "vídeos",
    "vídeos"
  ],
  "WELCOME TO PROTUBE": [
    "BIENVENIDO A PROTUBE",
    "BENVINGUT A PROTUBE"
  ],
  "Create your account": [
    "Crea tu cuenta",
    "Crea el teu compte"
  ],
  "Welcome back": [
    "Bienvenido de nuevo",
    "Benvingut de nou"
  ],
  "Join ProTube and start sharing your videos.": [
    "Únete a ProTube y empieza a compartir vídeos.",
    "Uneix-te a ProTube i comença a compartir vídeos."
  ],
  "Log in to continue to your private page.": [
    "Inicia sesión para continuar a tu página privada.",
    "Inicia sessió per continuar a la teva pàgina privada."
  ],
  "Log in to your account to continue.": [
    "Inicia sesión para continuar.",
    "Inicia sessió per continuar."
  ],
  "Username": [
    "Nombre de usuario",
    "Nom d'usuari"
  ],
  "Email address": [
    "Correo electrónico",
    "Correu electrònic"
  ],
  "Password": [
    "Contraseña",
    "Contrasenya"
  ],
  "Choose your username": [
    "Elige tu nombre de usuario",
    "Tria el teu nom d'usuari"
  ],
  "Use 3 to 30 letters, numbers or underscores.": [
    "Usa de 3 a 30 letras, números o guiones bajos.",
    "Fes servir de 3 a 30 lletres, números o guions baixos."
  ],
  "Use at least 8 characters.": [
    "Usa al menos 8 caracteres.",
    "Fes servir almenys 8 caràcters."
  ],
  "At least 8 characters": [
    "Al menos 8 caracteres",
    "Almenys 8 caràcters"
  ],
  "Your password": [
    "Tu contraseña",
    "La teva contrasenya"
  ],
  "Create account": [
    "Crear cuenta",
    "Crear compte"
  ],
  "Log in": [
    "Iniciar sesión",
    "Iniciar sessió"
  ],
  "Sign up": [
    "Registrarse",
    "Registrar-se"
  ],
  "Already have an account?": [
    "¿Ya tienes una cuenta?",
    "Ja tens un compte?"
  ],
  "Don't have an account?": [
    "¿No tienes cuenta?",
    "No tens compte?"
  ],
  "Back to videos": [
    "Volver a los vídeos",
    "Tornar als vídeos"
  ],
  "Back to explore": [
    "Volver a explorar",
    "Tornar a explorar"
  ],
  "Video not found": [
    "Vídeo no encontrado",
    "Vídeo no trobat"
  ],
  "This video does not exist or is no longer available.": [
    "Este vídeo no existe o ya no está disponible.",
    "Aquest vídeo no existeix o ja no està disponible."
  ],
  "This video could not be played. Check the MP4 file and its codec.": [
    "No se pudo reproducir el vídeo. Comprueba el MP4 y su códec.",
    "No s'ha pogut reproduir el vídeo. Comprova l'MP4 i el còdec."
  ],
  "♥ Liked": [
    "♥ Me gusta",
    "♥ M'agrada"
  ],
  "♡ Like video": [
    "♡ Me gusta",
    "♡ M'agrada"
  ],
  "✓ Saved for later": [
    "✓ Guardado para después",
    "✓ Desat per a més tard"
  ],
  "+ Watch later": [
    "+ Ver más tarde",
    "+ Veure més tard"
  ],
  "Category": [
    "Categoría",
    "Categoria"
  ],
  "Recommended videos": [
    "Vídeos recomendados",
    "Vídeos recomanats"
  ],
  "More videos will appear here as creators upload them.": [
    "Aquí aparecerán más vídeos cuando se publiquen.",
    "Aquí apareixeran més vídeos quan es publiquin."
  ],
  "Video rating": [
    "Valoración del vídeo",
    "Valoració del vídeo"
  ],
  "ratings": [
    "valoraciones",
    "valoracions"
  ],
  "Rate this video": [
    "Valorar este vídeo",
    "Valorar aquest vídeo"
  ],
  "Rate": [
    "Valorar",
    "Valorar"
  ],
  "Log in to rate": [
    "Inicia sesión para valorar",
    "Inicia sessió per valorar"
  ],
  "Could not load or save your rating.": [
    "No se pudo cargar o guardar la valoración.",
    "No s'ha pogut carregar o desar la valoració."
  ],
  "Log in to subscribe": [
    "Inicia sesión para suscribirte",
    "Inicia sessió per subscriure't"
  ],
  "Subscribe": [
    "Suscribirse",
    "Subscriure's"
  ],
  "Unsubscribe": [
    "Cancelar suscripción",
    "Cancel·lar subscripció"
  ],
  "Subscription unavailable.": [
    "Suscripción no disponible.",
    "Subscripció no disponible."
  ],
  "Continue watching": [
    "Continuar viendo",
    "Continuar veient"
  ],
  "Start over": [
    "Empezar de nuevo",
    "Començar de nou"
  ],
  "Revisit videos you have watched.": [
    "Vuelve a ver los vídeos que has visto.",
    "Torna a veure els vídeos que has vist."
  ],
  "Videos from creators you subscribe to.": [
    "Vídeos de creadores a los que estás suscrito.",
    "Vídeos dels creadors als quals estàs subscrit."
  ],
  "Could not load videos.": [
    "No se pudieron cargar los vídeos.",
    "No s'han pogut carregar els vídeos."
  ],
  "No videos yet.": [
    "Todavía no hay vídeos.",
    "Encara no hi ha vídeos."
  ],
  "CREATOR PROFILE": [
    "PERFIL DEL CREADOR",
    "PERFIL DEL CREADOR"
  ],
  "Published videos": [
    "Vídeos publicados",
    "Vídeos publicats"
  ],
  "Loading creator profile...": [
    "Cargando perfil...",
    "Carregant perfil..."
  ],
  "Creator not found": [
    "Creador no encontrado",
    "Creador no trobat"
  ],
  "This profile does not exist.": [
    "Este perfil no existe.",
    "Aquest perfil no existeix."
  ],
  "This creator has not added a description yet.": [
    "Este creador aún no ha añadido una descripción.",
    "Aquest creador encara no ha afegit una descripció."
  ],
  "No public videos from this creator yet.": [
    "Este creador aún no tiene vídeos públicos.",
    "Aquest creador encara no té vídeos públics."
  ]
};
export function translate(language:Language,key:string):string {
  return language==='en'?key:dictionary[key]?.[language==='es'?0:1]??key;
}
export const LanguageContext=createContext<{language:Language;setLanguage:(language:Language)=>void;t:(key:string)=>string}>({language:'en',setLanguage:()=>{},t:key=>key});
export const useLanguage=()=>useContext(LanguageContext);
