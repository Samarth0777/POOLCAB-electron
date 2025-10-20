import { createSlice } from "@reduxjs/toolkit"

const initialState={
    auth:false
}

const authSlice=createSlice({
    name:"auth",
    initialState,
    reducers:{
        check_auth:async(state,action)=>{
            const res=await window.electronApi.checkAuth({token:localStorage.getItem('token')})
            if(res.status==200)
                state.auth=true
        }
    }
})

export const {check_auth}=authSlice.actions
export default authSlice.reducer