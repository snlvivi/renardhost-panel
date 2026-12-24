/**
 * RenardHost Local Test & Preview Server
 * Serves a local preview of the RenardHost panel theme and documentation.
 * Preview only: it mocks the panel layout, it does not run Pterodactyl itself.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const ROOT_DIR = path.join(__dirname, '..');

const PREVIEW_HTML = `
<!DOCTYPE html>
<html lang="fr" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>RenardHost Panel - Preview locale</title>
    <link rel="stylesheet" href="/theme/renardhost.css">
    <style>
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'Inter', system-ui, sans-serif; background: var(--renard-dark-bg); }
        .shell { display: flex; min-height: 100vh; }
        .sidebar { width: 230px; flex: none; padding: 18px 14px; display: flex; flex-direction: column; gap: 4px; }
        .brand { display: flex; align-items: center; gap: 10px; padding: 6px 10px 18px; }
        .brand img { width: 34px; height: 34px; }
        .brand strong { letter-spacing: .14em; font-size: 15px; }
        .nav-label { font-size: 10px; letter-spacing: .18em; color: var(--renard-text-muted); padding: 14px 10px 6px; }
        .nav-item { padding: 8px 10px; border-radius: 8px; color: var(--renard-text-muted); font-size: 14px; }
        .nav-item.active { background: linear-gradient(90deg, rgba(255,103,18,.22), rgba(255,103,18,.05)); color: #fff; font-weight: 600; }
        .main { flex: 1; padding: 18px 22px; min-width: 0; }
        .topbar { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
        .search { flex: 1; max-width: 420px; background: #0A1120; border: 1px solid var(--renard-border); border-radius: 999px; padding: 9px 16px; color: var(--renard-text-muted); font-size: 14px; }
        .status { margin-left: auto; font-size: 13px; color: #34D399; font-weight: 600; }
        .server-head { padding: 18px 20px; border-radius: 16px; display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .server-head h1 { margin: 0; font-size: 20px; letter-spacing: .02em; }
        .offline { font-size: 11px; border: 1px solid var(--renard-border); border-radius: 999px; padding: 2px 8px; color: var(--renard-text-muted); }
        .addr { color: var(--renard-text-muted); font-size: 13px; }
        .power { margin-left: auto; display: flex; gap: 8px; }
        .btn-primary { background: var(--renard-orange); color: #fff; border: none; padding: 8px 16px; cursor: pointer; }
        .btn-ghost { background: #16213A; color: #fff; border: 1px solid var(--renard-border); padding: 8px 16px; cursor: pointer; }
        .btn-ghost.danger { color: #F87171; }
        .content { display: grid; grid-template-columns: 1fr 260px; gap: 16px; margin-top: 16px; align-items: start; }
        .console { border-radius: 16px; padding: 18px; min-height: 300px; font-family: 'JetBrains Mono', monospace; font-size: 13px; }
        .side-stack { display: flex; flex-direction: column; gap: 12px; }
        .copy-card { background: var(--renard-orange) !important; border: none !important; color: #fff; padding: 16px; border-radius: 16px; }
        .copy-card small { opacity: .85; }
        .stat { padding: 14px 16px; border-radius: 14px; }
        .stat .label { color: var(--renard-text-muted); font-size: 12px; }
        .stat .value { font-size: 20px; font-weight: 700; margin-top: 2px; }
        .cmd { margin-top: 12px; border-radius: 12px; padding: 12px 16px; color: var(--renard-text-muted); font-size: 13px; }
        .side-footer { margin-top: auto; border-top: 1px solid var(--renard-border); padding: 12px 10px 4px; display: flex; justify-content: space-between; color: var(--renard-text-muted); font-size: 17px; }
        .example-title { font-size: 11px; letter-spacing: .18em; color: var(--renard-text-muted); margin: 22px 0 10px; }
        .stellar-card { border-radius: 15px; padding: 25px; }
        .stellar-card .row { display: flex; justify-content: space-between; align-items: baseline; }
        .stellar-card h2 { margin: 0; font-size: 18px; }
        .stellar-status { color: #9B7F82; font-size: 13px; }
        .stellar-online { color: #7F9B8B; }
        .stellar-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; margin: 14px 0 18px; font-size: 14px; }
        .stellar-stats span { color: var(--renard-text-muted); }
        .stellar-btn { display: block; width: 100%; background: var(--renard-orange); color: #fff; border: none; border-radius: 10px; padding: 10px; font-weight: 600; cursor: pointer; font-size: 14px; }
        .stellar-btn:hover { background: var(--renard-orange-hover); }
        .bar { height: 6px; border-radius: 999px; background: #16213A; overflow: hidden; margin-top: 5px; }
        .bar i { display: block; height: 100%; background: var(--renard-orange); border-radius: 999px; }
        .bar.green i { background: #2FBF71; }
        .power-row { display: flex; gap: 8px; margin-top: 16px; }
        .pwr { border: none; border-radius: 8px; padding: 6px 14px; font-weight: 600; cursor: pointer; font-size: 13px; color: #fff; }
        .pwr.green { background: #2FBF71; } .pwr.grey { background: #16213A; border: 1px solid var(--renard-border); } .pwr.red { background: #E5484D; }
        @media (max-width: 900px) { .sidebar { display: none; } .content { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
<div class="shell">
    <aside class="sidebar">
        <div class="brand"><img src="/public/renardhost/logo.svg" alt="RenardHost"><strong>RENARDHOST</strong></div>
        <div class="nav-label">ESSENTIELS</div>
        <div class="nav-item active">Console</div>
        <div class="nav-item">Fichiers</div>
        <div class="nav-item">Startup</div>
        <div class="nav-item">Settings</div>
        <div class="nav-label">MANAGEMENT</div>
        <div class="nav-item">Bases de données</div>
        <div class="nav-item">Backups</div>
        <div class="nav-item">Network</div>
        <div class="nav-item">Schedules</div>
        <div class="side-footer"><span title="Thème">☀</span><span title="Admin">⚙</span><span title="Déconnexion">➜</span></div>
    </aside>
    <main class="main">
        <div class="topbar">
            <div class="search">Rechercher un serveur...</div>
            <span class="status">● Preview locale</span>
        </div>
        <section class="card server-head">
            <div>
                <h1>MON-SERVEUR <span class="offline">OFFLINE</span></h1>
                <div class="addr">play.renardhost.com &nbsp;•&nbsp; PaperMC 1.21</div>
            </div>
            <div class="power">
                <button class="btn-primary">▶ Start</button>
                <button class="btn-ghost">↻ Restart</button>
                <button class="btn-ghost">■ Stop</button>
                <button class="btn-ghost danger">Kill</button>
            </div>
        </section>
        <div class="content">
            <div>
                <section class="console">
                    <div><span style="color:#FF8A3D">container@renardhost~</span> <span style="color:#E8EEF7">Server marked as offline...</span></div>
                    <p style="color:var(--renard-text-muted)">Démarrez le serveur et le log apparaîtra ici.</p>
                </section>
                <div class="card cmd">» &nbsp;Tapez une commande...</div>
            </div>
            <div class="side-stack">
                <div class="copy-card"><small>Copy address</small><div><strong>play.renardhost.com:25565</strong></div><small>Point your client here to connect.</small></div>
                <div class="card stat"><div class="label">CPU</div><div class="value">0.0%</div></div>
                <div class="card stat"><div class="label">Memory</div><div class="value">0 MB</div></div>
                <div class="card stat"><div class="label">Disk</div><div class="value">1.29 GB</div></div>
                <div class="card stat"><div class="label">Network</div><div class="value">0 B/s <small style="color:#34D399">In</small> · 0 B/s <small style="color:#F87171">Out</small></div></div>
            </div>
        </div>
        <div class="example-title">EXEMPLE — CARTE SERVEUR (STYLE ARIX)</div>
        <section class="card stellar-card">
            <div style="height:84px;border-radius:12px;background:linear-gradient(120deg,rgba(16,185,129,.55),rgba(13,21,38,.9) 75%);margin-bottom:14px;position:relative"><span style="position:absolute;left:12px;bottom:10px;background:rgba(0,0,0,.45);color:#fff;font-size:11px;padding:3px 9px;border-radius:999px">Minecraft</span></div>
            <div class="row"><h2>Mon Serveur Minecraft</h2><span class="stellar-status">Offline</span></div>
            <p style="font-family:monospace;color:var(--renard-text-muted);font-size:13px;margin:8px 0 0">play.renardhost.com:25565</p>
            <div style="margin-top:16px;display:flex;flex-direction:column;gap:12px">
                <div><div style="display:flex;justify-content:space-between;font-size:12px"><span>CPU</span><span>0% / 200%</span></div><div class="bar green"><i style="width:2%"></i></div></div>
                <div><div style="display:flex;justify-content:space-between;font-size:12px"><span>Memory</span><span>0 MB / 8 GB</span></div><div class="bar"><i style="width:1%"></i></div></div>
                <div><div style="display:flex;justify-content:space-between;font-size:12px"><span>Disk</span><span>1.29 GB / 20 GB</span></div><div class="bar"><i style="width:7%"></i></div></div>
            </div>
            <div class="power-row">
                <button class="pwr green">▶ Start</button>
                <button class="pwr grey">↻ Restart</button>
                <button class="pwr red">■ Stop</button>
            </div>
        </section>
        <p style="color:var(--renard-text-muted);font-size:12px">Hors ligne : bouton Start vert. En ligne : Restart/Stop. Statut en ligne : <span class="stellar-online">● Online</span></p>
    </main>
</div>
</body>
</html>`;

const MIME = {
    '.css': 'text/css',
    '.html': 'text/html; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.md': 'text/markdown; charset=utf-8',
    '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

    if (urlPath === '/preview') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(PREVIEW_HTML);
        return;
    }

    const relative = urlPath === '/' ? 'README.md' : urlPath.replace(/^\/+/, '');
    const filePath = path.normalize(path.join(ROOT_DIR, relative));
    if (!filePath.startsWith(ROOT_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('403 Forbidden');
        return;
    }

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
        } else {
            res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'text/plain' });
            res.end(data);
        }
    });
});

server.listen(PORT, () => {
    console.log(`[RENARDHOST LOCAL TEST] Server running at http://localhost:${PORT}`);
    console.log(`[RENARDHOST LOCAL TEST] Preview available at http://localhost:${PORT}/preview`);
});
