# Déploiement EAS – Accès sans PC (toi + partenaire)

## Important : pas Expo Go du store

EAS Update **ne fonctionne pas** avec l’app Expo Go du store. Pour utiliser l’app sans PC, il faut installer un **build preview** généré par EAS. Ce build reçoit les mises à jour OTA (sans réinstaller).

---

## 1. Premier build iOS (une seule fois)

```bash
npm run build:ios
```

ou :

```bash
eas build --profile preview --platform ios
```

- Connecte-toi à ton compte Expo si demandé.
- À la fin, tu obtiens un **lien** pour installer l’app sur ton iPhone (et celui de ta partenaire).
- Envoie ce lien à ta partenaire pour qu’elle installe l’app.

---

## 2. Publier des mises à jour (sans rebuild)

Après chaque modification de code que tu veux déployer :

```bash
npm run update
```

ou :

```bash
eas update --branch production --message "Description du changement"
```

L’app se met à jour automatiquement au prochain lancement (toi et ta partenaire).

---

## 3. Résumé des commandes

| Action | Commande |
|--------|----------|
| Créer un build iOS installable | `npm run build:ios` |
| Publier une mise à jour OTA | `npm run update` |
| Avec message personnalisé | `eas update --branch production --message "Fix bug X"` |

---

## 4. Prérequis

- Compte Expo (gratuit) : [expo.dev](https://expo.dev)
- EAS CLI : `npm install -g eas-cli`
- Apple Developer (gratuit) pour distribution interne, ou compte payant pour TestFlight
