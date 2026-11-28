# LAB 7 : Authentification JWT et autorisation avec Node.js et Express

Suite du Lab 6 : l'API de gestion de produits et de catégories est protégée. Les utilisateurs s'inscrivent et se connectent pour recevoir un token JWT, valable 1 heure. Les droits dépendent ensuite du rôle (`USER` ou `ADMIN`).

## Prérequis

- Node.js 18 ou plus récent (testé avec Node.js 24)
- MySQL 8 (testé avec MySQL 8.4)

## Installation

1. Créer la base, l'utilisateur MySQL et les tables (dont `users`), puis les données d'exemple, en tant que `root` :

```bash
mysql -u root -p < sql/create_database.sql
mysql -u root -p < sql/seed_data.sql
```

Les deux scripts peuvent être relancés sans risque, y compris sur la base du Lab 6.

2. Installer les dépendances et créer le fichier `.env` :

```bash
npm install
cp .env.example .env
```

Dans `.env`, remplacer `JWT_SECRET` par une longue valeur aléatoire, par exemple :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

3. Lancer le serveur :

```bash
npm start        # node src/app.js
npm run dev      # nodemon
```

### Comptes de test

| Utilisateur | Mot de passe | Rôle |
|-------------|--------------|------|
| `admin` | `admin123` | ADMIN |
| `alice` | `user123` | USER |

Les mots de passe sont stockés hachés avec bcrypt (10 tours). Pour créer un autre administrateur directement en SQL, il faut d'abord générer le hachage, car la connexion utilise `bcrypt.compare` :

```bash
node -e "import('bcrypt').then(b => b.default.hash('motdepasse', 10).then(console.log))"
```

puis insérer ce hachage avec `role = 'ADMIN'`.

## Endpoints

### Authentification

| Méthode | URL | Accès | Statut |
|---------|-----|-------|--------|
| POST | `/api/auth/register` | public | 201, 400, 409 si le nom ou l'email existe |
| POST | `/api/auth/login` | public | 200 `{ token, role }`, 400, 401 |
| GET | `/api/auth/me` | connecté | 200 (profil sans mot de passe) |
| POST | `/api/auth/refresh` | connecté | 200 `{ token, role }` |
| DELETE | `/api/auth/me` | connecté | 204 |

Validation de l'inscription : nom d'utilisateur d'au moins 3 caractères, email valide, mot de passe d'au moins 6 caractères. Le rôle n'est pas lu dans la requête : un nouveau compte est toujours `USER`.

### Produits et catégories

| Méthode | URL | USER | ADMIN |
|---------|-----|:----:|:-----:|
| GET | `/api/products`, `/api/products/search`, `/api/products/:id` | oui | oui |
| POST | `/api/products`, `/api/products/with-category` | non | oui |
| PUT, DELETE | `/api/products/:id` | non | oui |
| GET | `/api/categories`, `/api/categories/:id` | oui | oui |
| POST, PUT, DELETE | `/api/categories...` | non | oui |

Toutes ces routes demandent un token : `Authorization: Bearer <token>`.

| Code | Cas |
|------|-----|
| 401 | Token absent, ou identifiants invalides à la connexion |
| 403 | Token invalide ou expiré, ou rôle insuffisant |
| 409 | Nom d'utilisateur, email ou nom de catégorie déjà utilisé |
| 500 | Erreur inattendue (MySQL indisponible par exemple) |

## Exercices

- **Rafraîchissement** : `POST /api/auth/refresh` renvoie un nouveau token d'une heure à partir d'un token encore valide.
- **Suppression du compte** : `DELETE /api/auth/me` supprime l'utilisateur connecté. Un token déjà émis reste valable jusqu'à son expiration, mais `/api/auth/me` renvoie alors 404 et une nouvelle connexion est refusée.
- **Journal des connexions échouées** : chaque échec est affiché dans la console et ajouté à `logs/failed-logins.log`, avec la date, le nom d'utilisateur, l'adresse IP et la raison (`mot de passe incorrect` ou `utilisateur inconnu`). La réponse reste la même dans les deux cas (`Identifiants invalides`), pour ne pas révéler si un compte existe.

## Corrections apportées au code du lab

- **`JWT_SECRET` vide.** Avec les modules ES, les imports s'exécutent avant le code de `app.js` : `dotenv.config()` y était appelé trop tard, et `auth.js` utilisait la valeur de repli `secret_key_dev`. Le fichier `.env` est chargé par `src/config/env.js`, premier import de `app.js`, et le serveur refuse de démarrer sans `JWT_SECRET`.
- **Connexion MySQL.** `db.js` lit les paramètres dans `.env` (`lab_user`, `lab_product`) au lieu de `root` et `lab6_products` écrits en dur.
- **`validators.js`.** Le fichier importé mais jamais créé existe : `src/middlewares/validators.js` exporte `registerRules` et `loginRules`.
- **Nom du dossier.** Un seul dossier `middlewares/`, comme au Lab 6.
- **Erreurs async.** Le projet utilise Express 5, qui transmet les erreurs des fonctions async au gestionnaire d'erreurs : une erreur MySQL dans un contrôleur ne bloque plus la requête.
- **CORS.** CORS est configuré avec les origines de `CORS_ORIGINS`.
- **Routes d'écriture.** Toutes les routes d'écriture des produits et des catégories sont réservées à `ADMIN`. L'API n'a pas de route PATCH ; si on en ajoute une, elle doit recevoir `authorize('ADMIN')` aussi.
- **Branche `JsonWebTokenError`.** Elle n'est pas dans le gestionnaire d'erreurs : `authenticate` intercepte déjà l'erreur du token et répond 403, cette branche ne serait donc jamais atteinte.

## Tests

Avec Postman : importer `postman/Lab7-Auth-JWT.postman_collection.json`, puis lancer **Run collection**, le serveur étant démarré. Les tokens sont enregistrés automatiquement dans les variables de la collection.

```bash
npx newman run postman/Lab7-Auth-JWT.postman_collection.json
```

## Exécution

**Démarrage du serveur** : le serveur écoute sur le port 3000, avec CORS et la connexion MySQL. Les connexions échouées de la démonstration apparaissent ensuite dans la console.

![Démarrage](docs/captures/01-demarrage.png)

**Scénario d'authentification** : inscription (le rôle `ADMIN` envoyé est ignoré), doublon (409), connexion et token, mauvais mot de passe (401), profil, accès sans token (401) ou avec un token invalide (403), écriture refusée à un USER (403) et acceptée pour l'ADMIN, rafraîchissement du token, suppression du compte.

![Démonstration](docs/captures/02-demonstration.png)

**Collection Postman exécutée avec Newman** : 23 requêtes et 29 assertions, aucun échec.

![Tests Newman](docs/captures/03-tests-newman.png)

**Table `users` et journal** : les mots de passe sont hachés avec bcrypt (`$2b$10$...`), et `logs/failed-logins.log` contient les tentatives échouées. Les comptes créés par la démonstration et par Postman n'apparaissent plus, car ils ont été supprimés avec `DELETE /api/auth/me`.

![Base de données](docs/captures/04-base-de-donnees.png)
