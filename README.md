FRONTEND — Documentation et instructions

Résumé
- Dossier principal : `Interface`
- Stack : React + Vite
- Port de dev par défaut : 5173
- Communication backend : API axios vers `http://localhost:4000/api`

Arborescence clé (extraits)
- `src/` : code source React
  - `components/` : composants réutilisables
  - `pages/` : pages (Login, Tickets, Dashboard, etc.)
  - `services/api.ts` : instance axios (baseURL par défaut `http://localhost:4000/api`)
  - `context/AuthContext.tsx` : gestion auth / token

Installation & développement
1. Depuis la racine du projet, ouvrir un terminal et aller dans le dossier Interface :

```powershell
cd "d:/L3/Web Ticket management/Interface"
npm install
npm run dev
```

2. L'application sera servie par Vite (ex. `http://localhost:5173`).

Build / Production
```powershell
cd "d:/L3/Web Ticket management/Interface"
npm run build
```
Les fichiers buildés sont dans `dist/` (config Vite). Déployer selon votre hébergeur (Netlify, Vercel, Azure, etc.).

Variables d'environnement utiles
- `VITE_API_BASE_URL` (optionnel) : si vous souhaitez paramétrer l'URL de l'API au lieu d'utiliser `src/services/api.ts` en dur.

Notes utiles
- Par défaut la base de l'API est `http://localhost:4000/api`. Modifiez `src/services/api.ts` ou fournissez une variable d'environnement si besoin.
- Token JWT est stocké dans `localStorage` (clé `token`).

*** End of FRONTEND.md
