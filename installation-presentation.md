# Installation Veille Cloud
*Ce document sert de script structuré pour la génération du diaporama (.pptx)*
**Thème Global:** Sombre (Fond: `#0A1628`)

---

## Slide 1 : Titre
**Titre :** Installation Veille Cloud
**Sous-titre :** Guide Débutant Pas à Pas ⚙️
**Badges :** `8 Étapes` | `PowerShell` | `Windows 10/11` | `Débutant`

---

## Slide 2 : Vue d'ensemble du Processus
**Titre :** Les 8 Étapes vers l'Automatisation
**Grille 2x4 (Cercles colorés) :**
1. 🔵 Installer Node.js
2. 🔵 Permissions
3. 🔵 Dossier
4. 🔵 Configuration
5. 🔵 Dépendances
6. 🟠 Clé API (Option).
7. 🟢 Lancement
8. 🟣 Automatisation

---

## Slide 3 : Préparez le terrain (Étapes 1 & 2)
**Titre :** Moteur & Droits d'Accès
**Visuel (2 Terminaux côte à côte) :**

*Terminal 1 (Node.js) :*
```powershell
winget install OpenJS.NodeJS.LTS
```

*Terminal 2 (Permissions PowerShell) :*
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

---

## Slide 4 : Initialisation du Projet (Étapes 3, 4, 5)
**Titre :** Création de l'Environnement
**Terminal Consolidé :**
```powershell
mkdir C:\projets\veille-cloud
cd C:\projets\veille-cloud
mkdir data

'{"dependencies":{"axios":"^1.6...}}' | Out-File package.json

npm install
```

---

## Slide 5 : Configuration Optionnelle IA (Étape 6)
**Titre :** Clé API Anthropic
**Visuel Gauche :** Console Anthropic (console.anthropic.com)
**Visuel Droit :** Terminal
```powershell
$env:ANTHROPIC_API_KEY="sk-ant-..."
```
> **⚠️ Alerte Orange :** Ne stockez jamais en texte clair sur le web.

---

## Slide 6 : Premier Contact (Étape 7)
**Titre :** Scraping en Action
**Visuel Haut :** Code
```powershell
node index.js
start rapport.html
```
**Visuel Bas :** 3 Commandes CLI Bonus (search.js)

---

## Slide 7 : Automatisation Initiale (Étape 8)
**Titre :** Le Réveil Automatique (8h00)
**Terminal Complet (Task Scheduler) :**
```powershell
$act = New-ScheduledTaskAction -Execute "node" -Argument "index.js" ...
$trig = New-ScheduledTaskTrigger -Daily -At "08:00"
$set = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ...
Register-ScheduledTask -TaskName "VeilleCloud" ...
```

---

## Slide 8 : Dépannage
**Titre :** Les Petits Hic Fréquents
**6 Cards (Problème → Solution) :**
- `npm err` → Redémarrez le terminal
- Script Bloqué → CommandExecution Policy
- Tâche non créée → Admin requis
- Pas de JSON → Exécuter d'abord index
- Aucun article → Vérifiez internet
- Doublons bizarres → Supprimez le JSON

---

## Slide 9 : C'est Prêt !
**Titre :** Installation Terminée ! 🎉
**Grande Statistique :** **"15 minutes"** chrono.
**Checklist (6 points) :**
- [x] Node.js installé
- [x] Dossiers prêts
- [x] npm install validé
- [x] Scraper fonctionnel
- [x] CLI de recherche dispo
- [x] Planification auto OK!
