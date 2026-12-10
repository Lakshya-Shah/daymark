import { createApi } from '../server/api.mjs';

let api;

export default function handler(request, response) {
  if (!process.env.DAYMARK_POSTGRES_URL) {
    response.writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify({ error: 'Daymark’s database is not configured for this deployment.' }));
    return;
  }
  api ??= createApi(process.env);
  return api(request, response, () => {
    response.writeHead(404, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify({ error: 'This endpoint does not exist.' }));
  });
}
