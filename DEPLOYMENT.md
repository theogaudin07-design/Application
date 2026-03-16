# Déploiement Vercel

## 1. Créer le projet sur Vercel

1. Va sur [vercel.com](https://vercel.com) → connecte-toi avec GitHub
2. **Add New** → **Project**
3. Importe le repo `Application`
4. **Framework Preset** : Other (ne pas changer)
5. Les paramètres sont déjà dans `vercel.json` :
   - Build : `npx expo export -p web`
   - Output : `dist`

## 2. Variables d'environnement

Dans **Settings** → **Environment Variables**, ajoute :

| Variable | Obligatoire | Description |
|----------|-------------|--------------|
| `EXPO_PUBLIC_APP_PASSWORD` | Oui | Mot de passe pour accéder à l'app (partage avec ta partenaire) |
| `EXPO_PUBLIC_SUPABASE_URL` | Non | URL Supabase (si tu utilises l'auth/DB) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Non | Clé anonyme Supabase |
| `EXPO_PUBLIC_OPENAI_API_KEY` | Non | Clé OpenAI (pour le chat médical IA) |

**Important** : Les variables `EXPO_PUBLIC_*` sont injectées au build. Redéploie après les avoir modifiées.

## 3. Node.js

Vercel utilise Node 18 par défaut (via `.nvmrc`). Si besoin : **Settings** → **General** → **Node.js Version** → 18.x

## 4. Déployer

- **Auto** : chaque push sur `main` déclenche un déploiement
- **Manuel** : Deployments → Redeploy

## 5. Partager avec ta partenaire

Envoie-lui :
- **URL** : `https://ton-projet.vercel.app`
- **Mot de passe** : celui de `EXPO_PUBLIC_APP_PASSWORD`

Elle peut ajouter l'URL à l'écran d'accueil (Safari → Partager → Sur l'écran d'accueil) pour un accès type app.

## 6. Test local avant push

```bash
npm run build:web
npx serve dist
```

Puis ouvre http://localhost:3000
