import http from 'node:http';

const server = http.createServer((req, res) => {
  if (req.url === '/latest/USD') {
    res.writeHead(500, {
      'Content-Type': 'application/json'
    });

    res.end(JSON.stringify({
      error: 'Simulated upstream error'
    }));

    return;
  }

  if (req.url === '/latest/EUR') {
    setTimeout(() => {
      res.writeHead(200, {
        'Content-Type': 'application/json'
      });

      res.end(JSON.stringify({
        result: 'success',
        base_code: 'EUR',
        rates: {
          KZT: 490
        }
      }));
    }, 10000);

    return;
  }

  res.writeHead(404);
  res.end();
});

server.listen(3001, '127.0.0.1', () => {
  console.log('Mock Exchange API running on port 3001');
});