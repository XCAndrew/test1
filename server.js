import { createReadStream, existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createServer } from 'node:http';

const port = process.env.PORT ?? 4173;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://${request.headers.host}`);
  const requestedPath = url.pathname === '/' ? '/index.html' : url.pathname;
  const filePath = join(process.cwd(), requestedPath);
  const fallbackPath = join(process.cwd(), 'index.html');
  const pathToServe = existsSync(filePath) && !filePath.endsWith('/') ? filePath : fallbackPath;

  response.setHeader('Content-Type', types[extname(pathToServe)] ?? 'text/plain');
  createReadStream(pathToServe).pipe(response);
}).listen(port, () => {
  console.log(`Posts demo available at http://localhost:${port}`);
});
