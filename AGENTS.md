# Instructions du projet — TP Synchro TMDB & Alertes

## Projet et stack

- Application web construite avec **AdonisJS**, **Lucid ORM** et **SQLite** (fork de `batosai/mmi3-td`).
- Données externes issues de l'**API TMDB** (détail film et prochaines sorties).
- Avant de modifier du code important ou d'ajouter une nouvelle fonctionnalité, propose un plan clair et explique les fichiers concernés.

## Commandes courantes

- Serveur de dev : `npm run dev`
- Worker de file : lancer le worker `@adonisjs/queue` dans un terminal dédié en écoutant les files `tmdb` et `mails` (en plus de la file par défaut si besoin).
- Base de données : commandes `ace` de migration et de seed (`node ace ...`).
- Vérification des types : `npm run typecheck`.

## Contraintes techniques impératives

- Tout traitement asynchrone, import/mise à jour TMDB, tâche planifiée ou envoi d'email passe par **`@adonisjs/queue`** avec le stockage **database** (SQLite).
- **Interdits** : ne propose ni `cron` système, ni `node-cron`, ni autre planificateur externe, ni `setInterval`, ni traitement lourd/bloquant pendant une requête HTTP.
- **Fuseau horaire** : utiliser le fuseau `Europe/Paris` pour les planifications et les calculs de dates de sortie (« aujourd'hui » / jour J).
- **Files dédiées** : ranger les jobs TMDB dans la file `tmdb` et les jobs d'emails dans la file `mails`.
- **Emails** : utiliser `@adonisjs/mail` (SMTP / MailDev en local) sans faire attendre la réponse HTTP.

## Conventions et règles de sécurité

- **Interdits secrets & fichiers locaux** : ne jamais lire, afficher ou commiter `.env`, clés/jetons API, ni fichiers de configuration locale (`*.local.json`, etc.).
- **Migrations** : ne pas modifier les migrations déjà jouées ; créer une nouvelle migration pour tout changement de schéma.
- **Réutilisation** : éviter la duplication de logique (par exemple conversion TMDB → modèle ou règle « film à venir »).
- **Langue** : commentaires, logs explicites et explications en français.
