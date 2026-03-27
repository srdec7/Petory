const express = require('express');
const path = require('path');
const http = require('http');
const app = express();
const port = 3000;

// React 앱 정적 파일 제공
app.use(express.static(path.join(__dirname, '.')));

// 기본 라우트
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// API 프록시 (백엔드와 통신)
app.use('/api', (req, res, next) => {
  const proxyReq = http.request({
    host: '127.0.0.1',
    port: 3001,
    path: '/api' + req.url,
    method: req.method,
    headers: req.headers
  }, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });
  
  proxyReq.on('error', (err) => {
    console.error('Proxy error:', err.message);
    if (!res.headersSent) {
      res.status(502).json({ error: 'Backend server is unreachable.' });
    }
  });

  req.pipe(proxyReq);
});

// SPA Support: 모든 경로를 index.html로 (API 제외)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const os = require('os');

function getLocalIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return 'localhost';
}

app.listen(port, '0.0.0.0', () => {
  console.log(`\n================================`);
  console.log(`🖥️  Local:   http://localhost:${port}`);
  console.log(`📱 Mobile:  http://${getLocalIp()}:${port}`);
  console.log(`================================\n`);
});