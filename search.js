const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'articles.json');

function printUsage() {
    console.log(`
Usage: node search.js [options] [keyword]

Arguments:
  keyword          Le mot-clé à rechercher dans le titre, résumé et catégories (optionnel)

Options:
  --type=TYPE      Filtrer par type (youtube ou article)
  --category=CAT   Filtrer par catégorie exacte
  --limit=N        Limiter le nombre de résultats

Exemples:
  node search.js "kubernetes"
  node search.js --type=youtube
  node search.js "aws" --limit=5
  node search.js --category=Security
`);
}

function search() {
    const args = process.argv.slice(2);
    
    if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
        printUsage();
        return;
    }

    if (!fs.existsSync(DB_PATH)) {
        console.error('Erreur: La base de données articles.json n\'existe pas. Veuillez exécuter index.js d\'abord.');
        return;
    }

    const data = fs.readFileSync(DB_PATH, 'utf8');
    let articles = JSON.parse(data);

    let keyword = '';
    let typeFilter = null;
    let categoryFilter = null;
    let limit = null;

    for (const arg of args) {
        if (arg.startsWith('--type=')) {
            typeFilter = arg.split('=')[1].toLowerCase();
        } else if (arg.startsWith('--category=')) {
            categoryFilter = arg.split('=')[1].toLowerCase();
        } else if (arg.startsWith('--limit=')) {
            limit = parseInt(arg.split('=')[1], 10);
        } else if (!arg.startsWith('--')) {
            keyword = arg.toLowerCase();
        }
    }

    // Filtrage
    let results = articles.filter(article => {
        let match = true;
        
        if (typeFilter && article.type !== typeFilter) {
            match = false;
        }
        
        if (categoryFilter && !article.categories.map(c => c.toLowerCase()).includes(categoryFilter)) {
            match = false;
        }
        
        if (keyword) {
            const searchContent = `${article.title} ${article.summary} ${article.categories.join(' ')}`.toLowerCase();
            if (!searchContent.includes(keyword)) {
                match = false;
            }
        }
        
        return match;
    });

    if (limit && limit > 0) {
        results = results.slice(0, limit);
    }

    // Affichage des résultats
    console.log(`\nTrouvé ${results.length} résultat(s)${limit ? ` (limité à ${limit})` : ''}:\n`);

    results.forEach((article, i) => {
        const date = new Date(article.date).toLocaleDateString('fr-FR');
        console.log(`[${i + 1}] ${article.title}`);
        console.log(`    URL:   ${article.url}`);
        console.log(`    Source: ${article.source} | Date: ${date} | Type: ${article.type}`);
        console.log(`    Tags:   ${article.categories.join(', ') || 'Aucun'}`);
        console.log('');
    });
}

search();
