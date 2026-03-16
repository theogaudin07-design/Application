# Déploiement web (accès privé)

## 1. Configurer le mot de passe

Crée un fichier `.env` à la racine (copie `.env.example`) :

```
EXPO_PUBLIC_APP_PASSWORD=ton_mot_de_passe_secret
```

Choisis un mot de passe et partage-le uniquement avec ta co-fondatrice.

## 2. Déployer sur Vercel (gratuit)

### Option A : Via le site Vercel

1. Va sur [vercel.com](https://vercel.com) et connecte-toi (GitHub)
2. "Add New" → "Project" → importe ton repo GitHub
3. **Variables d'environnement** : ajoute `EXPO_PUBLIC_APP_PASSWORD` = ton mot de passe
4. Build : `npx expo export -p web`
5. Output : `dist`
6. Deploy

### Option B : Via la CLI

```bash
npm i -g vercel
vercel
```

Quand demandé, ajoute la variable `EXPO_PUBLIC_APP_PASSWORD` dans le dashboard Vercel (Settings → Environment Variables).

## 3. Partager l'accès

Envoie l’URL Vercel (ex. `https://ton-app.vercel.app`) à ta co-fondatrice avec le mot de passe. Elle pourra :
- Ouvrir l’URL sur son iPhone (Safari)
- Entrer le mot de passe une fois par session
- Ajouter à l’écran d’accueil pour un accès type app

## 4. Test local

```bash
# Sans mot de passe (pas de gate)
npm run web

# Avec mot de passe (teste la gate)
EXPO_PUBLIC_APP_PASSWORD=test npm run web
```
