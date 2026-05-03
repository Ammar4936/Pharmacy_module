import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  auth: {
    register: (payload) => ipcRenderer.invoke('auth:register', payload),
    login: (payload) => ipcRenderer.invoke('auth:login', payload),
    forgotRequest: (payload) => ipcRenderer.invoke('auth:forgot-request', payload),
    forgotReset: (payload) => ipcRenderer.invoke('auth:forgot-reset', payload)
  },
  products: {
    list: (payload) => ipcRenderer.invoke('products:list', payload),
    create: (payload) => ipcRenderer.invoke('products:create', payload),
    update: (payload) => ipcRenderer.invoke('products:update', payload),
    remove: (payload) => ipcRenderer.invoke('products:remove', payload)
  }
})
