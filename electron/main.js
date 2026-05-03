import 'dotenv/config'
import { app, BrowserWindow, shell, ipcMain } from 'electron'
import { join } from 'path'
import {
  initDatabase,
  registerUser,
  loginUser,
  requestPasswordReset,
  resetPasswordWithOtp,
  listProducts,
  createProduct,
  updateProduct,
  removeProduct
} from './db.js'

const isDev = !app.isPackaged

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 1024,
    minHeight: 700,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (isDev && process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  initDatabase().catch((error) => {
    console.error('MongoDB init failed:', error.message)
  })

  ipcMain.handle('auth:register', async (_event, payload) => {
    try {
      const user = await registerUser(payload)
      return { ok: true, data: user }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  })

  ipcMain.handle('auth:login', async (_event, payload) => {
    try {
      const user = await loginUser(payload)
      return { ok: true, data: user }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  })

  ipcMain.handle('auth:forgot-request', async (_event, payload) => {
    try {
      const data = await requestPasswordReset(payload?.email || '')
      return { ok: true, data }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  })

  ipcMain.handle('auth:forgot-reset', async (_event, payload) => {
    try {
      const data = await resetPasswordWithOtp(payload)
      return { ok: true, data }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  })

  ipcMain.handle('products:list', async (_event, payload) => {
    try {
      const data = await listProducts(payload?.ownerId)
      return { ok: true, data }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  })

  ipcMain.handle('products:create', async (_event, payload) => {
    try {
      const data = await createProduct(payload.ownerId, payload.product)
      return { ok: true, data }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  })

  ipcMain.handle('products:update', async (_event, payload) => {
    try {
      const data = await updateProduct(payload.ownerId, payload.product)
      return { ok: true, data }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  })

  ipcMain.handle('products:remove', async (_event, payload) => {
    try {
      const data = await removeProduct(payload.ownerId, payload.id)
      return { ok: true, data }
    } catch (error) {
      return { ok: false, error: error.message }
    }
  })

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
