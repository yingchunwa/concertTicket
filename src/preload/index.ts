import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('concertTicket', {
  version: '0.1.0',
});
