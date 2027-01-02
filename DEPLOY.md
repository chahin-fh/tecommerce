# Mettre la boutique en ligne

Tout tourne sur un seul serveur avec Docker : boutique, API, PostgreSQL, Redis
et Caddy (HTTPS automatique). La base du serveur démarre **sans produit de
démonstration**.

## 1. Ce qu'il faut

- Un serveur Linux (Ubuntu 22.04 ou 24.04), 4 Go de RAM conseillés, 20 Go de disque.
- Un nom de domaine.
- Les ports 80 et 443 ouverts, et libres (pas d'Apache ni de Nginx déjà lancé).

Dans la zone DNS du domaine, créez deux enregistrements **A** vers l'IP du serveur :

| Nom | Sert à |
| --- | --- |
| `votredomaine.tn` | la boutique et le dashboard `/admin` |
| `api.votredomaine.tn` | l'API et Medusa Admin `/app` |

Attendez que `ping api.votredomaine.tn` montre la bonne IP avant de continuer.

## 2. Préparer le serveur

```bash
curl -fsSL https://get.docker.com | sh
sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw enable
git clone https://github.com/chahin-fh/tecommerce.git && cd tecommerce
```

Le code doit être poussé sur GitHub avant le `git clone`. Si `docker` demande les
droits root, lancez `sudo usermod -aG docker $USER`, puis reconnectez-vous.

Serveur avec 2 Go de RAM : ajoutez du swap, sinon la construction peut échouer.

```bash
sudo fallocate -l 4G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 3. Configurer et lancer

```bash
cp .env.example .env
nano .env          # domaine, email et mot de passe admin, WhatsApp
./deploy.sh
```

Le script crée les mots de passe internes, la base, la région Tunisie (TND), la
livraison (7 TND, gratuite dès 150 TND, express 12 TND), les 4 catégories, le
code `TECOMMERCE10`, le compte admin et le certificat HTTPS.

Le fichier `.env` contient tous les secrets. Gardez-en une copie en lieu sûr, et
ne le mettez jamais sur GitHub.

## 4. Ajouter vos produits

Dans Medusa Admin (`https://api.votredomaine.tn/app`), **Products > Create** :

1. Titre, description et photos. Le **sous-titre** est le nom affiché en arabe.
2. Options : nommez-les `Taille` et `Couleur` (ou `Format`). Un produit sans
   option marche aussi.
3. Une des 4 catégories : Streetwear, Cosmétiques, Électronique, Déco Maison.
4. Le canal de vente par défaut, et le **Shipping profile** par défaut. Sans lui,
   la commande est refusée.
5. Un prix en **TND** pour chaque variante, et **Manage inventory** activé.
6. Publiez le produit, puis mettez le stock.

Dans le dashboard (`https://votredomaine.tn/admin`), choisissez ensuite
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

## En cas de problème

```bash
docker compose ps                     # état de chaque service
docker compose logs --tail 100 backend
docker compose logs --tail 100 caddy  # erreurs de certificat HTTPS
```

- **Pas de HTTPS** : le DNS ne pointe pas encore vers le serveur, ou le port 80 est fermé.
- **Changer `ADMIN_PASSWORD` dans `.env`** ne change pas le mot de passe Medusa.
  Le dashboard utilise les deux : changez-le aussi dans Medusa, puis relancez `./deploy.sh`.
- **Ne lancez jamais** `docker compose down -v` : `-v` efface la base et les photos.
