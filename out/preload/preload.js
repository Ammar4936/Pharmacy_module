"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  platform: process.platform,
  auth: {
    register: (payload) => electron.ipcRenderer.invoke("auth:register", payload),
    login: (payload) => electron.ipcRenderer.invoke("auth:login", payload),
    forgotRequest: (payload) => electron.ipcRenderer.invoke("auth:forgot-request", payload),
    forgotReset: (payload) => electron.ipcRenderer.invoke("auth:forgot-reset", payload)
  },
  products: {
    list: (payload) => electron.ipcRenderer.invoke("products:list", payload),
    create: (payload) => electron.ipcRenderer.invoke("products:create", payload),
    update: (payload) => electron.ipcRenderer.invoke("products:update", payload),
    remove: (payload) => electron.ipcRenderer.invoke("products:remove", payload)
  }
});
