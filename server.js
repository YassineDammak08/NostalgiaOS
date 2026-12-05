const express = require('express');
const path = require('path');
const cors = require('cors');
const compression = require('compression');

const app = express();
const port = process.env.PORT || process.env.INNER_OS_PORT || 3000;

app.use(cors());
app.use(compression());
app.use(express.json());

app.get('/favicon.ico', (_req, res) => {
    res.sendFile(path.resolve(__dirname, 'favicon.ico'));
});

app.get('/api/system', (_req, res) => {
    res.json({
        os: 'KolibriOS 0.7.7.0 Web',
        node: process.version,
        platform: process.platform,
        uptimeSec: Math.floor(process.uptime()),
    });
});

app.use(
    express.static(path.resolve(__dirname), {
        setHeaders: (res, filePath) => {
            if (filePath.endsWith('.wasm')) {
                res.setHeader('Content-Type', 'application/wasm');
            }
        },
    })
);

const server = app.listen(port, () => {
    console.log(`KolibriOS Web running at http://localhost:${port}`);
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use.`);
    } else {
        console.error(err);
    }
    process.exit(1);
});
