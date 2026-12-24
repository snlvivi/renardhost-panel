/**
 * RenardHost Local Test & Preview Server
 * Serves a local preview of the RenardHost panel theme and documentation.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const ROOT_DIR = path.join(__dirname, '..');

const server = http.createServer((req, res) => {
    let filePath = path.join(ROOT_DIR, req.url === '/' ? 'README.md' : req.url);
    
    if (req.url === '/preview') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
            <!DOCTYPE html>
            <html lang="fr" class="dark">
            <head>
                <meta charset="UTF-8">
                <title>RenardHost Panel - Local Preview</title>
                <link rel="stylesheet" href="/theme/renardhost.css">
                <style>
                    body { margin: 0; padding: 20px; font-family: 'Inter', sans-serif; }
                    .preview-container { max-width: 1200px; margin: 0 auto; }
                    .header { display: flex; justify-content: space-between; align-items: center; padding: 20px; background: var(--renard-card-bg); border-radius: 12px; border: 1px solid var(--renard-border); margin-bottom: 20px; }
                    .logo-area { display: flex; align-items: center; gap: 15px; }
                    .logo-box { width: 40px; height: 40px; background: var(--renard-orange); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; }
                    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
                    .card { padding: 20px; border-radius: 12px; }
                    .btn-renard { background: var(--renard-orange); color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; }
                    .btn-renard:hover { background: var(--renard-orange-hover); }
                </style>
            </head>
            <body>
                <div class="preview-container">
                    <div class="header">
                        <div class="logo-area">
                            <div class="logo-box">🦊</div>
                            <h2>RENARDHOST PANEL</h2>
                        </div>
                        <div>
                            <span style="color: var(--renard-text-muted);">Status: </span>
                            <span style="color: #10B981; font-weight: bold;">● Online (Local Test Mode)</span>
                        </div>
                    </div>
                    
                    <div class="grid">
                        <div class="card">
                            <h3>Serveur Minecraft #1</h3>
                            <p style="color: var(--renard-text-muted);">Version: 1.20.4 • PaperMC</p>
                            <p>RAM: 6GB / 8GB (75%)</p>
                            <button class="btn-renard">Gérer le serveur</button>
                        </div>
                        <div class="card">
                            <h3>Serveur FiveM #1</h3>
                            <p style="color: var(--renard-text-muted);">Roleplay • ESX Framework</p>
                            <p>RAM: 4GB / 16GB (25%)</p>
                            <button class="btn-renard">Gérer le serveur</button>
                        </div>
                        <div class="card">
                            <h3>Ressources Globales</h3>
                            <p>CPU: 12% utilisé</p>
                            <p>Disque: 45GB / 200GB</p>
                            <button class="btn-renard">Statistiques</button>
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `);
        return;
    }

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
        } else {
            const ext = path.extname(filePath);
            let contentType = 'text/plain';
            if (ext === '.css') contentType = 'text/css';
            else if (ext === '.html') contentType = 'text/html';
            else if (ext === '.png') contentType = 'image/png';
            else if (ext === '.md') contentType = 'text/markdown';
            
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        }
    });
});

server.listen(PORT, () => {
    console.log(`[RENARDHOST LOCAL TEST] Server running at http://localhost:${PORT}`);
    console.log(`[RENARDHOST LOCAL TEST] Preview available at http://localhost:${PORT}/preview`);
});
