NEOVADICE — version live (force join)
=====================================

1) Install Node.js
   - https://nodejs.org  (version LTS)
   - Vérifie : ouvre un terminal et tape  node -v

2) Ouvre un terminal dans ce dossier
   cd neovadice-server

3) Installe les dépendances
   npm install

4) Lance le serveur
   npm start

5) Ouvre le site
   http://localhost:3000

------------------------------------------------
ADMIN (force join)
------------------------------------------------
- Coin bas-droite de la page → petite zone invisible → clique
- Code : neova2026
- Tu vois la liste des gens ONLINE (leur ID de session)
- Clique "Select" sur un mec
- Remplis Place ID + Job ID
- Clique "Force Join"
→ LE NAVIGATEUR DE CE MEC ouvre le lien Roblox tout seul

------------------------------------------------
TEST RAPIDE
------------------------------------------------
1. Lance le serveur
2. Ouvre http://localhost:3000 dans Chrome
3. Ouvre aussi http://localhost:3000 dans un autre navigateur (ou fenêtre privée)
4. Dans un des deux → admin → tu dois voir 2 IDs online
5. Select l'autre ID → mets un Place ID + Job ID de test → Force Join
→ l'autre fenêtre ouvre Roblox

------------------------------------------------
METTRE EN LIGNE (pour que tes potes y accèdent)
------------------------------------------------
Options simples :
- Railway / Render / Fly.io : upload le dossier, "npm start"
- VPS (Contabo, OVH...) : node + pm2
- Ou utilise un tunnel temporaire pour tester :
    npx localtunnel --port 3000
  (donne un lien public temporaire)

Change le code admin dans server.js ET public/index.html :
  const ADMIN_CODE = "neova2026";

------------------------------------------------
Fichiers
------------------------------------------------
server.js          → backend (liste online + force join)
public/index.html  → site NeovaDice
package.json       → dépendances
