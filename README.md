# Commentateur de match (version autonome, IA Albert)

👉 **Ouvrir l'application : https://commentateur-two.vercel.app**

Application d'EPS : les élèves commentent un match de basket, de handball, de football, d'ultimate ou de tennis de table. La voix est transcrite et comprise par **Albert**, l'IA de l'État. Classes, équipes et statistiques restent sur l'appareil (tablette ou ordinateur), jamais sur un serveur.

## Ce qui part où

- **La page** est servie par Vercel, depuis Paris (`cdg1`).
- **Les courts extraits de voix** (quelques secondes, découpés à chaque pause) et **le texte du commentaire avec les prénoms des équipes observées** passent par une petite fonction Vercel, qui les envoie à Albert. Rien n'est enregistré au passage.
- **La clé Albert** reste dans les réglages de Vercel. Elle n'est jamais visible dans la page.
- **Les classes, les équipes et les matchs** sont gardés dans le navigateur de l'appareil.

Vercel est une entreprise américaine, même si la fonction tourne à Paris. Parlez-en à votre DPO (délégué à la protection des données) avant un usage en classe. Si votre académie met un serveur à votre disposition, l'application peut y être installée telle quelle : c'est un dossier `public/` et deux fonctions.

---

## Pas à pas (environ 20 minutes)

### 1. Obtenir votre clé Albert
1. Allez sur https://albert.playground.etalab.gouv.fr/ et connectez-vous avec **ProConnect**, en utilisant votre adresse académique.
2. Ouvrez la page **API Keys** et cliquez sur **Create key**.
3. **Copiez la clé tout de suite** : elle ne sera plus affichée ensuite. Gardez-la dans un endroit sûr.

Si l'accès vous est refusé, l'adresse de contact est albert.api@numerique.gouv.fr.

### 2. Mettre le code sur GitHub
1. Sur https://github.com, cliquez sur **New repository**. Nommez-le `commentateur-eps` et choisissez **Private**.
2. Sur la page du dépôt vide, cliquez sur **uploading an existing file**.
3. Glissez **le contenu** du dossier (pas le dossier lui-même) : `api/`, `public/`, `package.json`, `vercel.json` et `README.md`.
4. Cliquez sur **Commit changes**.

### 3. Mettre en ligne avec Vercel
1. Allez sur https://vercel.com, puis **Sign Up** et **Continue with GitHub**. L'offre gratuite **Hobby** suffit.
2. Cliquez sur **Add New… → Project**, puis sur **Import** à côté de `commentateur-eps`.
3. Avant de déployer, ouvrez **Environment Variables** et ajoutez :
   - `ALBERT_API_KEY`, avec votre clé Albert ;
   - `APP_CODE`, avec un code de votre choix (par exemple `eps2026`). Sans ce code, n'importe qui ayant l'adresse pourrait utiliser votre clé.
4. Cliquez sur **Deploy**. Une minute plus tard, vous avez une adresse du type `https://commentateur-eps.vercel.app`.

### 4. Premier lancement sur chaque appareil
1. Ouvrez l'adresse dans Chrome, Edge ou Safari.
2. Touchez les réglages, en haut à droite, tapez votre code d'accès, puis touchez **OK** et **Tester la connexion**. Le message doit être « Connexion réussie ».
3. Dans **Match**, touchez le micro et acceptez l'autorisation du navigateur.

Pendant le match, le texte de ce qui est dit est caché : le bouton **Texte** l'affiche ou le cache. Touchez une action pour la corriger ou la supprimer.

**Une seule équipe** : dans **Équipes**, sous « Qui observer ? », touchez **Une seule équipe** puis choisissez-la. Seules ses actions sont notées ; l'adversaire, son score et la possession ne sont pas comptés.

Astuce : ajoutez la page à l'écran d'accueil de la tablette pour l'ouvrir comme une application.

**Prénoms rares** : dans la liste des élèves, ajoutez entre parenthèses comment le prénom se prononce ou comment l'IA l'écrit, par exemple `Kyliann (Kilian / Kilyan)`. Les prénoms des deux équipes sont aussi donnés à la transcription pour qu'elle les écrive correctement, et chaque correction de joueur dans la liste des actions est retenue pour la suite.

**Écran allumé** : pendant que le micro écoute, l'application empêche l'écran de se mettre en veille (sinon le téléphone coupe le micro). Si l'écran s'éteint quand même, le micro redémarre tout seul au retour sur la page.

---

## Réglages facultatifs (variables Vercel)

| Variable | Rôle |
|---|---|
| `ALBERT_TEXT_MODEL` | Imposer un modèle de texte précis. Par défaut : Gemma, puis Ministral, puis gpt-oss, avec repli automatique si un modèle est refusé ou saturé. |
| `ALBERT_AUDIO_MODEL` | Imposer un modèle de transcription précis. |
| `ALBERT_BASE_URL` | Autre adresse d'API, par défaut `https://albert.api.etalab.gouv.fr/v1`. |

Après avoir changé une variable, relancez un déploiement dans Vercel : **Deployments → … → Redeploy**.

## En cas de souci
- **« Code d'accès incorrect »** : le code tapé sur l'appareil n'est pas le même que `APP_CODE`.
- **« La clé Albert n'est pas réglée »** : la variable `ALBERT_API_KEY` manque. Ajoutez-la, puis lancez un **Redeploy**.
- **« Albert ne répond pas »** : Albert est peut-être saturé ou votre clé a expiré (une clé dure au plus 1 an). En attendant, ajoutez les actions avec **+ Action**.
- **L'écran s'éteint quand même** (vieux iPhone, mode économie d'énergie) : réglez la mise en veille automatique du téléphone sur « Jamais » pendant le cours, ou désactivez le mode économie d'énergie.
- **Le texte arrive par phrases, pas mot à mot** : c'est normal. La voix est envoyée à chaque pause du commentateur.
