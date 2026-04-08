const Parser = require('rss-parser');
const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');
const reportGenerator = require('./report');

const parser = new Parser({
    customFields: {
        item: [
            ['media:group', 'mediaGroup'],
            ['content:encoded', 'contentEncoded']
        ]
    }
});

const DB_PATH = path.join(__dirname, 'data', 'articles.json');

const CATEGORIES = {
    'AWS': ['aws', 'amazon web services', 'ec2', 'lambda', 's3', 'eks'],
    'Azure': ['azure', 'microsoft cloud', 'aks', 'azure functions'],
    'GCP': ['gcp', 'google cloud', 'gke', 'bigquery', 'vertex'],
    'Kubernetes': ['kubernetes', 'k8s', 'helm', 'kubectl', 'pod', 'container'],
    'Serverless': ['serverless', 'faas', 'lambda', 'cloud functions', 'knative'],
    'DevOps': ['devops', 'ci/cd', 'github actions', 'terraform', 'ansible', 'gitops'],
    'AI/ML Cloud': ['ai', 'ml', 'llm', 'machine learning', 'sagemaker', 'vertex ai'],
    'Security': ['security', 'iam', 'zero trust', 'soc2', 'compliance', 'vault']
};

const SOURCES = [
    // YouTube
    { name: 'AWS YouTube', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCd6MoB9NC6kjDDJqoG8Ph1w', type: 'youtube' },
    { name: 'Google Cloud YouTube', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCJS9pqu9BzkAMNTmzNMNhvg', type: 'youtube' },
    { name: 'Microsoft Azure YouTube', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC0m-80FnNY2Qb7obvTL_2fA', type: 'youtube' },
    // Blogs
    { name: 'Dev.to Cloud', url: 'https://dev.to/feed/tag/cloud', type: 'article' },
    { name: 'Dev.to Kubernetes', url: 'https://dev.to/feed/tag/kubernetes', type: 'article' },
    { name: 'Dev.to DevOps', url: 'https://dev.to/feed/tag/devops', type: 'article' },
    { name: 'Dev.to AWS', url: 'https://dev.to/feed/tag/aws', type: 'article' },
    { name: 'TechCrunch Cloud', url: 'https://techcrunch.com/tag/cloud-computing/feed/', type: 'article' },
    { name: 'TheNewStack', url: 'https://thenewstack.io/feed/', type: 'article' },
    { name: 'AWS Blog', url: 'https://aws.amazon.com/blogs/aws/feed/', type: 'article' },
    { name: 'Google Cloud Blog', url: 'https://cloudblog.withgoogle.com/rss/', type: 'article' },
    { name: 'Azure Blog', url: 'https://azure.microsoft.com/en-us/blog/feed/', type: 'article' },
    { name: 'Kubernetes Blog', url: 'https://kubernetes.io/feed.xml', type: 'article' },
    { name: 'InfoQ Cloud', url: 'https://www.infoq.com/cloud-computing/rss/', type: 'article' }
];

function isWithinOneYear(dateStr) {
    const pubDate = new Date(dateStr);
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    return pubDate >= oneYearAgo;
}

function categorize(text) {
    const textLower = text.toLowerCase();
    const foundCategories = [];
    
    for (const [category, keywords] of Object.entries(CATEGORIES)) {
        for (const keyword of keywords) {
            if (textLower.includes(keyword)) {
                foundCategories.push(category);
                break;
            }
        }
    }
    
    return foundCategories;
}

function loadDB() {
    try {
        if (fs.existsSync(DB_PATH)) {
            const data = fs.readFileSync(DB_PATH, 'utf8');
            return JSON.parse(data);
        }
    } catch (e) {
        console.error('Error loading DB:', e.message);
    }
    return [];
}

function saveDB(db) {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function deduplicate(existing, newItems) {
    const urlSet = new Set(existing.map(item => item.url));
    const toAdd = [];
    
    for (const item of newItems) {
        if (!urlSet.has(item.url)) {
            toAdd.push(item);
            urlSet.add(item.url);
        }
    }
    
    return [...existing, ...toAdd];
}

async function scrapeRSS(source) {
    console.log(`Scraping ${source.name}...`);
    const articles = [];
    
    try {
        const feed = await parser.parseURL(source.url);
        for (const item of feed.items) {
            if (item.pubDate && isWithinOneYear(item.pubDate)) {
                let summary = item.contentSnippet || item.content || item.description || '';
                // Clean HTML tags and truncate
                summary = summary.replace(/<[^>]*>?/gm, '').trim();
                summary = summary.substring(0, 300) + (summary.length > 300 ? '...' : '');

                const searchContent = `${item.title} ${summary}`;
                const categories = categorize(searchContent);
                
                articles.push({
                    title: item.title,
                    url: item.link,
                    date: new Date(item.pubDate).toISOString(),
                    source: source.name,
                    type: source.type,
                    summary: summary,
                    categories: categories
                });
            }
        }
    } catch (e) {
        console.error(`Failed to scrape ${source.name}: ${e.message}`);
    }
    
    return articles;
}

async function main() {
    console.log('Starting Veille Cloud Scraper...');
    let db = loadDB();
    console.log(`Loaded ${db.length} existing articles.`);
    
    let newArticles = [];
    
    for (const source of SOURCES) {
        const articles = await scrapeRSS(source);
        newArticles = newArticles.concat(articles);
    }
    
    db = deduplicate(db, newArticles);
    
    // Sort descending by date
    db.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    saveDB(db);
    console.log(`Saved ${db.length} total articles.`);
    
    console.log('Generating HTML report...');
    reportGenerator.generateReport(db);
    console.log('Report generated successfully at rapport.html');
}

if (require.main === module) {
    main();
}

module.exports = {
    isWithinOneYear,
    categorize,
    loadDB,
    saveDB,
    deduplicate,
    scrapeRSS,
    main
};
