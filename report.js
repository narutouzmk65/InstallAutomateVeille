const fs = require('fs');
const path = require('path');

function generateReport(articles) {
    const CATEGORIES = ['AWS', 'Azure', 'GCP', 'Kubernetes', 'Serverless', 'DevOps', 'AI/ML Cloud', 'Security'];
    
    // Calculate stats
    const stats = {};
    CATEGORIES.forEach(cat => stats[cat] = 0);
    let untagged = 0;
    
    articles.forEach(article => {
        if (article.categories.length === 0) {
            untagged++;
        } else {
            article.categories.forEach(cat => {
                if (stats[cat] !== undefined) stats[cat]++;
            });
        }
    });

    const categoriesHtml = CATEGORIES.map(cat => `
        <div class="stat-card">
            <h3>${cat}</h3>
            <div class="count">${stats[cat]}</div>
        </div>
    `).join('');

    const articlesHtml = articles.map(article => {
        const typeClass = article.type === 'youtube' ? 'type-youtube' : 'type-article';
        const typeLabel = article.type === 'youtube' ? 'YouTube' : 'Article';
        const tags = article.categories.map(cat => `<span class="tag">${cat}</span>`).join('');
        const date = new Date(article.date).toLocaleDateString('fr-FR');
        
        return `
            <div class="article-card" data-title="${article.title.toLowerCase()}" data-summary="${article.summary.toLowerCase()}" data-tags="${article.categories.join(' ').toLowerCase()}">
                <div class="card-header">
                    <span class="badge ${typeClass}">${typeLabel}</span>
                    <span class="source">${article.source}</span>
                    <span class="date">${date}</span>
                </div>
                <a href="${article.url}" target="_blank" class="card-title">${article.title}</a>
                <p class="summary">${article.summary}</p>
                <div class="tags">
                    ${tags}
                </div>
            </div>
        `;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Veille Cloud - Rapport d'Articles</title>
    <style>
        :root {
            --bg-color: #0f172a;
            --text-color: #f8fafc;
            --card-bg: #1e293b;
            --border-color: #334155;
            --accent-color: #3b82f6;
            --youtube-red: #ef4444;
            --article-green: #10b981;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: var(--bg-color);
            color: var(--text-color);
            margin: 0;
            padding: 20px;
        }
        header {
            text-align: center;
            margin-bottom: 40px;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
            margin-bottom: 30px;
        }
        .stat-card {
            background-color: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: 15px;
            text-align: center;
        }
        .stat-card h3 {
            margin: 0 0 10px 0;
            font-size: 14px;
            color: #94a3b8;
        }
        .stat-card .count {
            font-size: 24px;
            font-weight: bold;
            color: var(--accent-color);
        }
        .search-container {
            margin-bottom: 30px;
            text-align: center;
        }
        #searchInput {
            width: 100%;
            max-width: 600px;
            padding: 12px 20px;
            font-size: 16px;
            border-radius: 24px;
            border: 1px solid var(--border-color);
            background-color: var(--card-bg);
            color: var(--text-color);
            outline: none;
        }
        #searchInput:focus {
            border-color: var(--accent-color);
        }
        .articles-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
            gap: 20px;
        }
        .article-card {
            background-color: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: 20px;
            display: flex;
            flex-direction: column;
        }
        .card-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 15px;
            font-size: 12px;
        }
        .badge {
            padding: 3px 8px;
            border-radius: 4px;
            font-weight: bold;
        }
        .type-youtube { background-color: rgba(239, 68, 68, 0.2); color: var(--youtube-red); }
        .type-article { background-color: rgba(16, 185, 129, 0.2); color: var(--article-green); }
        .source { color: #94a3b8; flex-grow: 1; }
        .date { color: #64748b; }
        .card-title {
            color: var(--text-color);
            font-size: 18px;
            font-weight: bold;
            text-decoration: none;
            margin-bottom: 10px;
            line-height: 1.4;
        }
        .card-title:hover {
            color: var(--accent-color);
            text-decoration: underline;
        }
        .summary {
            color: #cbd5e1;
            font-size: 14px;
            line-height: 1.5;
            margin-bottom: 15px;
            flex-grow: 1;
        }
        .tags {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        }
        .tag {
            background-color: #334155;
            color: #e2e8f0;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
        }
        .hidden { display: none !important; }
    </style>
</head>
<body>
    <header>
        <h1>☁️ Veille Cloud</h1>
        <p>Mis à jour le ${new Date().toLocaleString('fr-FR')}</p>
    </header>

    <div class="stats-grid">
        ${categoriesHtml}
    </div>

    <div class="search-container">
        <input type="text" id="searchInput" placeholder="Rechercher par mot-clé, tag...">
    </div>

    <div class="articles-grid" id="articlesGrid">
        ${articlesHtml}
    </div>

    <script>
        document.getElementById('searchInput').addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const cards = document.querySelectorAll('.article-card');
            
            cards.forEach(card => {
                const title = card.getAttribute('data-title');
                const summary = card.getAttribute('data-summary');
                const tags = card.getAttribute('data-tags');
                
                if (title.includes(searchTerm) || summary.includes(searchTerm) || tags.includes(searchTerm)) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    </script>
</body>
</html>`;

    fs.writeFileSync(path.join(__dirname, 'rapport.html'), html);
}

module.exports = { generateReport };
