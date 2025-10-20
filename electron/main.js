const {app, BrowserWindow, ipcMain} = require("electron")
const path = require("path")
const connectDB=require("./db/connection")
const {login, fchAllPost, fchUser, getbookedrides, getpostedrides, updateprofile, checkAuth, fchAllUser, getBookedRides, getPostedRides, blacklist, unblock, signup} = require("./IPC/user")
const {bookRide, postRide, updateRide} =require('./IPC/post')

const createwindow=()=>{
    let win=new BrowserWindow({
        height:600,
        width:600,
        webPreferences:{
            preload:path.join(__dirname,'preload.js'),
            nodeIntegration:false,
            contextIsolation:true
        }
    })
    connectDB()
    // In development we load the Vite dev server. When the app is packaged
    // we load the built `index.html` from `client/dist`.
    if (app.isPackaged) {
        // packaged: files from root `build.files` are placed next to the
        // electron folder inside the app.asar, so .. -> project root inside asar
        // win.loadFile(path.join(__dirname, '..', 'client', 'index.html'))
        win.loadURL('http://localhost:5173')
        connectDB()
    } else {
        // development: use Vite dev server
        win.loadURL('http://localhost:5173')
        // optional: open devtools in development
        win.webConcdtents.openDevTools()
        connectDB()
    }
    // win.loadURL('http://localhost:5173')
    connectDB()
}

app.whenReady().then(createwindow)

//IPC Main................................

ipcMain.handle('signup',signup)
ipcMain.handle('login',login)
ipcMain.handle('fchAllPost',fchAllPost)
ipcMain.handle('bookRide',bookRide)
ipcMain.handle('fchUser',fchUser)
ipcMain.handle('postRide',postRide)
ipcMain.handle('getbookedrides',getbookedrides)
ipcMain.handle('getpostedrides',getpostedrides),
ipcMain.handle('updateprofile',updateprofile)
ipcMain.handle('checkAuth',checkAuth)
ipcMain.handle('updateRide',updateRide)
ipcMain.handle('fchAllUser',fchAllUser),
ipcMain.handle('getBookedRides',getBookedRides)
ipcMain.handle('getPostedRides',getPostedRides)
ipcMain.handle('blacklist',blacklist)
ipcMain.handle('unblock',unblock)