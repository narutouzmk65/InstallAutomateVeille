# Installation de Veille Cloud - Windows 10/11

**Date :** 8 Avril 2026
**Niveau :** Débutant absolu
**Objectif :** Guider l'installation étape par étape du projet.

## Étape 1 : Installer Node.js

Node.js est le moteur permettant d'exécuter Veille Cloud.
1. Ouvrez `PowerShell` en tant qu'Administrateur (Clic-droit sur le bouton Windows > Terminal (Administrateur)).
2. Copiez-collez cette commande et appuyez sur Entrée :
```powershell
winget install OpenJS.NodeJS.LTS
```
3. Une fois terminé, **fermez** votre fenêtre PowerShell, et ouvrez-en une nouvelle (toujours en administrateur).
4. Vérifiez que l'installation a réussi en tapant :
```powershell
node --version
```
*(Cela doit vous renvoyer une version comme v20.x.x)*

## Étape 2 : Autoriser les scripts PowerShell

Par défaut, Windows bloque les scripts personnalisés.
Tapez la commande suivante :
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```
Un message apparaîtra. Tapez `O` (pour Oui), et appuyez sur Entrée.

## Étape 3 : Créer l'espace de travail

Nous allons créer un dossier pour le projet. Toujours dans PowerShell :
```powershell
mkdir C:\projets\veille-cloud
cd C:\projets\veille-cloud
mkdir data
```

## Étape 4 : Fichier de Configuration

Copiez puis collez exactement la ligne ci-dessous :
```powershell
'{"name":"veille-cloud","version":"1.0.0","dependencies":{"axios":"^1.6.0","cheerio":"^1.0.0","rss-parser":"^3.13.0"}}' | Out-File -FilePath package.json -Encoding utf8
```
Cela crée un fichier indispensable indiquant ce dont le projet a besoin.

## Étape 5 : Installer le projet

Maintenant, téléchargez les composants requis :
```powershell
npm install
```

## Étape 6 : Configuration Optionnelle (Clé API Anthropic)

Si vous possédez une clé API Anthropic pour de futures fonctionnalités d'intelligence artificielle :
```powershell
$env:ANTHROPIC_API_KEY="sk-ant-..."
```
> **⚠️ ALERTE DE SÉCURITÉ** : Ne partagez jamais votre clé.

## Étape 7 : Premier Lancement !

Le projet est prêt :
```powershell
node index.js
start rapport.html
```

## Étape 8 : Automatisation (Tâches Planifiées Windows)

Pour éviter de lancer `node index.js` manuellement tous les matins, enregistrons une tâche automatique :
```powershell
$action = New-ScheduledTaskAction -Execute "node" -Argument "C:\projets\veille-cloud\index.js" -WorkingDirectory "C:\projets\veille-cloud"
$trigger = New-ScheduledTaskTrigger -Daily -At "08:00"
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Minutes 10)
Register-ScheduledTask -TaskName "VeilleCloud" -Action $action -Trigger $trigger -Settings $settings
```

## Tableau de Dépannage

| Problème / Message | Solution |
|--------------------|----------|
| L'automatisation refuse de créer la tâche | PowerShell doit être exécuté en tant qu'Administrateur ! |
| npm n'est pas reconnu | Assurez-vous d'avoir redémarré PowerShell à l'étape 1. |
| Aucune donnée / rapport vide | Vérifiez votre connexion Internet (le scraping en dépend). |
