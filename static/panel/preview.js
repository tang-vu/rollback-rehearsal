import { start } from './app.js';

start(async command => {
  const response = await fetch('/session', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(command)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
});
