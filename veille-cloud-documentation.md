# Veille Cloud - Documentation Technique

**Date :** 8 Avril 2026
**Projet :** Veille Cloud Automatisée

## Fiche Projet
| Système Requis | Durée de mise en place | Niveau | Outils Principaux |
|---------------|-----------------------|--------|------------------|
| Windows 10/11 | 15 - 30 minutes | Débutant | Node.js, RSS, HTML |

---

## Section 1 : Vue d'ensemble et objectifs
Le projet **Veille Cloud** est un outil entièrement automatisé permettant de regrouper, filtrer, catégoriser et afficher les derniers articles et vidéos techniques concernant le Cloud Computing.
Son objectif principal est de pallier la dispersion de l'information (YouTube, Blogs, Newsletters) en centralisant tout dans un tableau de bord HTML unique et consultable hors ligne.

## Section 2 : Prérequis
- Un ordinateur sous **Windows 10 ou Windows 11**.
- Un compte Anthropic (optionnel si la catégorisation avancée LLM est ajoutée plus tard).
- L'outil de ligne de commande `PowerShell`.

## Section 3 : Installation Node.js
Ouvrez PowerShell en tant qu'administrateur et exécutez :

```powershell
# Installer Node.js version LTS
winget install OpenJS.NodeJS.LTS

# Autoriser les scripts locaux
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
# Taper O puis Entrée

# Vérifier l'installation
node --version
npm --version
```

## Section 4 : Création du projet
Dans votre terminal PowerShell :

```powershell
# Créer le répertoire
mkdir C:\projets\veille-cloud
cd C:\projets\veille-cloud
mkdir data

# Créer le package.json
'{"name":"veille-cloud","version":"1.0.0","dependencies":{"axios":"^1.6.0","cheerio":"^1.0.0","rss-parser":"^3.13.0"}}' | Out-File -FilePath package.json -Encoding utf8

# Installer les dépendances
npm install
```

## Section 5 : Fichiers du projet
| Fichier | Rôle |
|---------|------|
| `package.json` | Fichier de configuration listant les dépendances (`axios`, `cheerio`, `rss-parser`). |
| `index.js` | Script principal qui scrappe les 17 sources, filtre, catégorise et gère la base. |
| `report.js` | Module qui génère l'interface HTML/CSS (thème sombre) et injecte le JavaScript. |
| `search.js` | Interface en Ligne de Commande (CLI) pour chercher rapidement un article. |
| `rapport.html` | Le fichier généré automatiquement avec les résultats visuels (tableau de bord). |
| `data/articles.json` | La base de données JSON locale stockant tous les articles trouvés. |

## Section 6 : Configuration clé API
*(Note : l'outil fonctionne actuellement avec une catégorisation locale par mots-clés, la clé Anthropic est préparée pour une future intégration d'IA)*

```powershell
# Définir l'API dans PowerShell
$env:ANTHROPIC_API_KEY="sk-ant-..."
```
> **⚠️ ALERTE DE SÉCURITÉ** : Ne stockez jamais votre clé API dans des fichiers publics ou sur GitHub.

## Section 7 : Premier lancement
Exécutez l'outil pour la première fois :

```powershell
node index.js
start rapport.html
```
*Résultat attendu :*
```text
Starting Veille Cloud Scraper...
Scraping AWS YouTube...
Scraping Dev.to Cloud...
Saved 45 total articles.
Generating HTML report...
Report generated successfully at rapport.html
```

## Section 8 : Automatisation Windows Task Scheduler
Pour que le script s'exécute automatiquement chaque matin à 8h00 :

```powershell
$action = New-ScheduledTaskAction -Execute "node" -Argument "C:\projets\veille-cloud\index.js" -WorkingDirectory "C:\projets\veille-cloud"
$trigger = New-ScheduledTaskTrigger -Daily -At "08:00"
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Minutes 10)
Register-ScheduledTask -TaskName "VeilleCloud" -Action $action -Trigger $trigger -Settings $settings
```

## Section 9 : Dépannage
| Problème | Solution |
|----------|----------|
| `node : terme non reconnu` | Redémarrez PowerShell après l'installation de Node.js. |
| `cannot be loaded because running scripts is disabled` | Exécutez `Set-ExecutionPolicy RemoteSigned`. |
| `Error: Cannot find module` | N'oubliez pas d'exécuter `npm install`. |
| Fichier JSON vide ou corrompu | Supprimez `data/articles.json` et relancez `node index.js`. |
| `rapport.html` ne s'ouvre pas | Vérifiez que le script `index.js` a bien terminé sans erreurs. |
| L'automatisation ne marche pas | Assurez-vous que l'ordinateur est allumé à 8h00. |

---
*Généré par Antigravity - Document Confidentiel 1*
