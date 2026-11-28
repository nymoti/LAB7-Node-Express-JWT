import { appendFile, mkdir } from 'node:fs/promises';

const LOG_FILE = new URL('../../logs/failed-logins.log', import.meta.url);

// exercice : log des connexions échouées
export async function logFailedLogin(username, ip, reason) {
  const line = `${new Date().toISOString()} | utilisateur="${username}" | ip=${ip} | ${reason}`;
  console.warn(`Connexion échouée : ${line}`);
  await mkdir(new URL('../../logs/', import.meta.url), { recursive: true });
  await appendFile(LOG_FILE, line + '\n');
}
