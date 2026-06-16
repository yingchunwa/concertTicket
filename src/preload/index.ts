import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('concertTicket', {
  version: '0.1.0',
  getDashboard: () => ipcRenderer.invoke('app:get-dashboard'),
  previewQueue: () => ipcRenderer.invoke('intent:preview-queue'),
  startFixtureRun: () => ipcRenderer.invoke('run:start-fixture'),
});
