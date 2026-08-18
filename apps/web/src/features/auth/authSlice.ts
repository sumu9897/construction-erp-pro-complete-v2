import {createSlice,type PayloadAction} from '@reduxjs/toolkit';import type {User} from '../../types/api';
const stored=typeof window!=='undefined'?localStorage.getItem('erp_access_token'):null;
interface State{accessToken:string|null;user:User|null}
const initialState:State={accessToken:stored,user:null};
const slice=createSlice({name:'auth',initialState,reducers:{setCredentials(state,action:PayloadAction<{accessToken:string;user?:User}>){state.accessToken=action.payload.accessToken;if(action.payload.user)state.user=action.payload.user;localStorage.setItem('erp_access_token',action.payload.accessToken)},setUser(state,action:PayloadAction<User>){state.user=action.payload},logoutLocal(state){state.accessToken=null;state.user=null;localStorage.removeItem('erp_access_token')}}});
export const {setCredentials,setUser,logoutLocal}=slice.actions;export default slice.reducer;
