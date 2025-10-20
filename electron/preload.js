const { ipcRenderer } = require("electron");
const { contextBridge } = require("electron/renderer");


contextBridge.exposeInMainWorld('electronAPI',{
    signup:(data)=>ipcRenderer.invoke('signup',data),
    login:(data)=>ipcRenderer.invoke('login',data),
    fchAllPost:()=>ipcRenderer.invoke('fchAllPost'),
    bookRide:(data)=>ipcRenderer.invoke('bookRide',data),
    fchUser:(data)=>ipcRenderer.invoke('fchUser',data),
    postRide:(data)=>ipcRenderer.invoke('postRide',data),
    getbookedrides:(data)=>ipcRenderer.invoke('getbookedrides',data),
    getpostedrides:(data)=>ipcRenderer.invoke('getpostedrides',data),
    updateprofile:(data)=>ipcRenderer.invoke('updateprofile',data),
    checkAuth:(data)=>ipcRenderer.invoke('checkAuth',data),
    updateRide:(data)=>ipcRenderer.invoke('updateRide',data),
    fchAllUser:(data)=>ipcRenderer.invoke('fchAllUser'),
    getBookedRides:(data)=>ipcRenderer.invoke('getBookedRides',data),
    getPostedRides:(data)=>ipcRenderer.invoke('getPostedRides',data),
    blacklist:(data)=>ipcRenderer.invoke('blacklist',data),
    unblock:(data)=>ipcRenderer.invoke('unblock',data)
})