# Mettre la boutique en ligne

Tout tourne sur un seul serveur avec Docker : boutique, API, PostgreSQL, Redis
et Caddy. La base du serveur démarre **sans produit de
démonstration**.

## 1. Ce qu'il faut

- Un serveur Linux (Ubuntu 22.04 ou 24.04), 4 Go de RAM conseillés, 20 Go de disque,
  allumé en permanence.
- Un compte Tailscale gratuit. Il donne une adresse du type
  `https://tcommerce.votre-reseau.ts.net`, avec HTTPS. Pas de DNS à régler, ni de
  port à ouvrir.

Pour utiliser votre propre domaine, voyez [Passer à un vrai domaine](#passer-à-un-vrai-domaine).

## 2. Préparer le serveur

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER      # puis déconnectez-vous et reconnectez-vous
```

Rien à installer pour Tailscale : la boutique a le sien, dans Docker. Si le serveur
utilise déjà Tailscale pour un autre site, celui-ci n'est pas touché.

Dans la console Tailscale (<https://login.tailscale.com/admin/dns>), activez
**MagicDNS** et **HTTPS Certificates**.

Récupérez le code (il doit être poussé sur GitHub avant) :

```bash
git clone https://github.com/chahin-fh/tecommerce.git && cd tecommerce
```

Serveur avec 2 Go de RAM : ajoutez du swap, sinon la construction peut échouer.

```bash
sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 3. Configurer et lancer

```bash
cp .env.example .env
nano .env          # nom de l'adresse (TS_NAME), email et mot de passe admin, WhatsApp
./deploy.sh
```

La première fois, le script affiche un lien Tailscale : ouvrez-le et acceptez. Il peut
en afficher un second pour autoriser **Funnel**.

Choisissez `TS_NAME` dès le départ : le changer plus tard casse les liens déjà partagés.

Le script crée les mots de passe internes, la base,
la région Tunisie (TND), la livraison (7 TND, gratuite dès 150 TND, express
12 TND), les 4 catégories, le code `TECOMMERCE10` et le compte admin. Il ouvre
ensuite le site au public, et affiche les adresses :

| Adresse | Sert à |
| --- | --- |
| `https://tcommerce.votre-reseau.ts.net` | la boutique, et le dashboard `/admin` |
| `https://tcommerce.votre-reseau.ts.net:8443/app` | Medusa Admin |

La toute première ouverture peut prendre quelques minutes, le temps que l'adresse
soit connue partout.

Le fichier `.env` contient tous les secrets. Gardez-en une copie en lieu sûr, et
ne le mettez jamais sur GitHub.

## 4. Ajouter vos produits

Dans Medusa Admin (adresse en `:8443/app`), **Products > Create** :

1. Titre, description et photos. Le **sous-titre** est le nom affiché en arabe.
2. Options : nommez-les `Taille` et `Couleur` (ou `Format`). Un produit sans
   option marche aussi.
3. Une des 4 catégories : Streetwear, Cosmétiques, Électronique, Déco Maison.
4. Le canal de vente par défaut, et le **Shipping profile** par défaut. Sans lui,
   la commande est refusée.
5. Un prix en **TND** pour chaque variante, et **Manage inventory** activé.
6. Publiez le produit, puis mettez le stock.

Dans le dashboard (`/admin`), choisissez ensuite
Nouveauté, Meilleure vente, Vente flash et l'ancien prix barré. L'accueil
affiche ces sélections. Un changement apparaît en une minute environ.

## 5. Vérifier avant d'annoncer

- [ ] Passez une vraie commande depuis un téléphone, puis suivez-la.
- [ ] Retrouvez-la dans le dashboard, puis annulez-la.
- [ ] Testez le code `TECOMMERCE10` et la livraison gratuite.
- [ ] Ouvrez le lien WhatsApp : c'est bien votre numéro.
- [ ] Lancez `./backup.sh` et copiez le résultat hors du serveur.

## Mettre à jour le site

```bash
./backup.sh
git pull
./deploy.sh
```

`deploy.sh` ne modifie jamais les prix, produits ou réglages existants.

## Sauvegardes

Tous les jours à 3h, avec `crontab -e` :

```
0 3 * * * /chemin/vers/tecommerce/backup.sh >> /var/log/tecommerce-backup.log 2>&1
```

Restaurer (**remplace** les données actuelles) :

```bash
docker compose stop frontend backend
docker compose exec -T postgres pg_restore -U medusa -d medusa --clean --if-exists < backups/db-DATE.dump
docker compose up -d --wait
docker compose exec -T backend tar -C /app -xzf - < backups/photos-DATE.tar.gz
```

## Passer à un vrai domaine

Funnel impose une adresse en `.ts.net` et limite le débit. Quand la boutique
grandit, achetez un domaine :

1. Créez deux enregistrements DNS **A** vers l'IP publique du serveur :
   `votredomaine.tn` et `api.votredomaine.tn`.
2. Ouvrez les ports : `sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw enable`
3. Fermez Funnel : `docker compose exec tailscale tailscale funnel reset`, puis
   `docker compose stop tailscale`
4. Dans `.env` : `ACCESS=domaine`, `SITE_URL=https://votredomaine.tn` et
   `API_URL=https://api.votredomaine.tn`.
5. Corrigez l'adresse des photos déjà envoyées (remplacez l'ancienne adresse) :

   ```bash
   ./backup.sh
   OLD=https://tcommerce.votre-reseau.ts.net:8443
   NEW=https://api.votredomaine.tn
   docker compose exec -T postgres psql -U medusa -d medusa \
     -c "update image set url = replace(url, '$OLD', '$NEW')" \
     -c "update product set thumbnail = replace(thumbnail, '$OLD', '$NEW')"
   ```
6. Relancez `./deploy.sh`.

## En cas de problème

```bash
docker compose ps                     # état de chaque service
docker compose logs --tail 100 backend
docker compose logs --tail 100 caddy
docker compose exec tailscale tailscale funnel status  # adresses ouvertes au public
```

- **Le site ne s'ouvre pas de l'extérieur** : `funnel status` doit montrer les ports 443
  et 8443. Sinon, vérifiez MagicDNS, HTTPS et Funnel dans la console, puis relancez `./deploy.sh`.
- **Changer `ADMIN_PASSWORD` dans `.env`** ne change pas le mot de passe Medusa.
  Le dashboard utilise les deux : changez-le aussi dans Medusa, puis relancez `./deploy.sh`.
- **Ne lancez jamais** `docker compose down -v` : `-v` efface la base et les photos.
