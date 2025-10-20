import '../Post/Post.css';
import { useState } from 'react';
// import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { getallrides, getpostedrides } from '../store/userSlice';
import AuthError from '../Error/AuthError';
// import i18n from '../../i18n';

const Post = () => {

    const [isSelectFocused, setIsSelectFocused] = useState(false);
    const [auth, setAuth] = useState(false);
    const navigate = useNavigate()
    const [user,setUser]=useState({})
    const [avlVehicle,setavlVehicle]=useState([])
    const redux_lang = useSelector((state) => state.user.lang)
    const [_chkprofile, setCheckProfile] = useState(true)
    const dispatch = useDispatch()

    //i18n initialization..........
    const { t: translate } = useTranslation()

    // change language..........
    // const changeLanguage = () => {
    //     i18n.changeLanguage(redux_lang)
    // }


    const _fch_user=async()=>{
        const res=await window.electronAPI.fchUser({
            username:localStorage.getItem("username")
        })
        // console.log(res)
        setavlVehicle(res.user.avlVehicle)
        setUser(res.user)
        setPost({...post,['firstName']:res.user.firstName,['lastName']:res.user.lastName,['contact']:res.user.contact})
    }

    const _chk_auth=async()=>{
        try {
            const res=await window.electronAPI.checkAuth({token:localStorage.getItem('token')})
            // console.log(res)
                if(res.status==200)
                    setAuth(true)
        } catch (error) {
            console.log("token expired:",error)
            setAuth(false)
        }
        // console.log("auth",auth)
    }

    useEffect(() => {
        // console.log("redux_user in post:", redux_user)
        // _chkAuth()
        _chk_auth()
        _fch_user()
    }, [])

    // useEffect(() => {
    //     changeLanguage()
    // }, [redux_lang])

    const [post, setPost] = useState({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        contact: user.contact || "",
        vehicle: "",
        to: "",
        from: "",
        seats: 0,
        totalSeats: 0,
        date_time: "",
        username: user.username || localStorage.getItem("username")
    });

    // useEffect(() => {
    //     if (redux_user && redux_user.firstName) {
    //         setPost(prev => ({ ...prev, firstName: redux_user.firstName }));
    //     }
    // }, [redux_user]);

    const handle_change = (e) => {
        const { name, value } = e.target;
        if (name === "seats") {
            setPost(prev => ({ ...prev, [name]: value, ['totalSeats']: value }))
        }
        else {
            setPost({ ...post, [e.target.name]: e.target.value });
        }
    };

    //fetch all posts............
    const _fch_Posts = async () => {
        try {
            const res = await axios.get("http://localhost:200/api/poolcab/v1/post/getrides", {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                }
            });

            if (res.status === 200) {
                // setPosts(res.data.posts);
                // setAllPosts(res.data.posts)
                // setAuth(true);
                dispatch(getallrides(res.data.posts))
            }
        } catch (err) {
            console.error("Error fetching posts", err);
        }
    };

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

    //post ride function........
    const handle_submit = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");

        const res=await window.electronAPI.postRide({post})
        console.log(res);
        if(res.status==201)
            toast.success(res.msg)

        // try {
        //     const res = await axios.post(
        //         "http://localhost:200/api/poolcab/v1/post/postride",
        //         post,
        //         {
        //             headers: {
        //                 "Content-Type": "application/json",
        //                 "Authorization": `Bearer ${token}`
        //             }
        //         }
        //     );
        //     if (res.statusText === "Created") {
        //         console.log("Post created successfully", res.data);
        //         setPost({ ...post, vehicle: "", from: "", to: "", seats: 0, date_time: "" });
        //         _fch_Posts()
        //         _fchposted_Rides()
        //         toast.success("Post created successfully");
        //     }
        // } catch (error) {
        //     console.error("Error creating post:", error);
        //     toast.error("Error creating post");
        // }
    };

    return <>
    {isSelectFocused && <div className="light-post-overlay" onClick={() => setIsSelectFocused(false)}></div>}
        <div className={`post-wrapper ${isSelectFocused ? 'light-blur-background' : ''} `}>
            <div className="post-content">
                <div className="post-title">
                    <h2>Post Your Ride</h2>
                </div>
                <div>
                    <form className='post-form' onSubmit={handle_submit}>
                        <div className="form-group">
                            <label htmlFor="firstName">{translate('firstName')}</label>
                            <input type="text" name="firstName" onChange={handle_change} placeholder="First Name" value={user.firstName} disabled required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="lastName">{translate('lastName')}</label>
                            <input type="text" name="lastName" onChange={handle_change} placeholder="Last Name" value={user.lastName} disabled required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="contact">{translate('contact')}</label>
                            <input type="text" name="contact" onChange={handle_change} placeholder="Contact Number" value={user.contact} disabled required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="vehicle">{translate('select-veh')}</label>
                            <select
                                name="vehicle"
                                onChange={handle_change}
                                onFocus={() => setIsSelectFocused(true)}
                                onBlur={() => setIsSelectFocused(false)}
                                value={post.value}
                                required
                            >
                                <option value="">-- Select Vehicle --</option>
                                {avlVehicle && avlVehicle.map((veh, index) => (
                                    <option key={index} value={veh}>{veh}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="from">{translate('from')}</label>
                            <input type="text" name="from" onChange={handle_change} placeholder="Starting Point" value={post.from} required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="to">{translate('to')}</label>
                            <input type="text" name="to" onChange={handle_change} placeholder="Destination" value={post.to} required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="seats">{translate('seats')}</label>
                            <input type="number" name="seats" min="1" onChange={handle_change} placeholder="Number of Seats" value={post.seats} required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="date_time">{translate('date-time')}</label>
                            <input type="datetime-local" name="date_time" onChange={handle_change} value={post.date_time} required />
                        </div>
                        <button type="submit" className="submit-btn">{translate('post-journey-btn')}</button>
                    </form>
                </div>
            </div>
            {!auth&&<AuthError/>}
        </div>
    </>;
};

export default Post;
