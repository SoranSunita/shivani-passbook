// सिंक सर्वर जाँच: /sync-ping
import w from '../src/worker.js';
export const onRequest = (c) => w.fetch(c.request, c.env);
