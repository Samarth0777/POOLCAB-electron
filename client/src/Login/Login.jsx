import '../Login/Login.css'
import { useState } from 'react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setuser } from '../store/userSlice';
const Login = () => {

   const [user, setUser] = useState({
      username: "",
      password: ""
   })

   const dispatch = useDispatch()
   const redux_user = useSelector((state) => state.user.user)
   const navigate = useNavigate()

   //fetch all rides..............
   const _fch_Posts = async () => {
      try {
         const res=await window.electronAPI.fchAllPosts()
         console.log(res)
      } catch (err) {
         console.error("Error fetching posts", err);
      }
   };

   //fetch booked rides............
   const _fchbooked_Rides = async () => {
      const res = await axios.post("http://localhost:200/api/poolcab/v1/user/getbookedrides",
         { username: localStorage.getItem("username") },
         {
            headers: {
               Authorization: `Bearer ${localStorage.getItem("token")}`
            }
         }
      )
      if (res.status === 200) {
         console.log("Fetched booked rides:", res.data);
         dispatch(getbookedrides(res.data.bookedRides));
      }
   }
   //fetch posted rides............
   const _fchposted_Rides = async () => {
      const res = await axios.post("http://localhost:200/api/poolcab/v1/user/getpostedrides",
         { username: localStorage.getItem("username") },
         {
            headers: {
               "Authorization": `Bearer ${localStorage.getItem("token")}`
            }
         }
      )
      if (res.status === 200) {
         console.log("Fetched posted rides:", res.data);
         dispatch(getpostedrides(res.data.postedRides));
      }
   }
   

   // useEffect(() => {
   //    console.log("redux_user updated: ", redux_user)
   // }, [redux_user])

   const fill = (e) => {
      const { name, value } = e.target
      setUser({
         ...user,
         [name]: value
      })
   }
   const handle_login = async (e) => {
      try {
        const res=await window.electronAPI.login(user)
      //   console.log(res)
        
        if(res.status===200){
            // console.log("User Logged In!")
            dispatch(setuser(res.username))
            // console.log("redux_user", redux_user)
            localStorage.setItem("username", res.username)
            localStorage.setItem("token", res.token)
            // _fch_Posts()
            // _fchbooked_Rides()
            // _fchposted_Rides()
            navigate("/home")
            toast.success(res.message)
        }
        else{
         toast.error(res.error)
        }
      } catch (error) {
         console.log("Error logging in:", error)
      }
   }


   return <>
      <div className="login-wrapper">
      <h1 className="login-title">Login</h1>
      <div className="form">
         <div className="login-username">
            <input className="forminput" type="text" onChange={fill} placeholder='Username' name="username" value={user.username} required />
         </div>
         <div className="login-password">
            <input className="forminput" type="password" onChange={fill} placeholder='Password' name="password" value={user.password} required />
         </div>
         <div className="submit">
            <button onClick={handle_login}>Login</button>
         </div>
         <div className="signup-link">
            Create Account? <a href="/signup">Sign Up</a>
         </div>
      </div>
   </div>
   </>
}
export default Login