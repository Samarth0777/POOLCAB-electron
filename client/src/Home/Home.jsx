import './Home.css'
import { useEffect, useState } from 'react'
import axios from 'axios';
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { useRef } from 'react';
import { getallrides } from '../store/userSlice';
import AuthError from '../Error/AuthError';
import { check_auth } from '../store/AuthSlice';
const Home = () => {
    const redux_posts = useSelector((state) => state.user.allrides)
    const [editMode, setEditMode] = useState(false)
    const [editedUser, setEditedUser] = useState()
    const [user, setUser] = useState({})
    const [posts, setPosts] = useState(redux_posts || []);
    const [selectedPost, setSelectedPost] = useState(null);
    const [allPosts, setAllPosts] = useState(redux_posts || []);
    const [bookedSeats, setBookedSeats] = useState(0);
    const [auth, setAuth] = useState(false)
    const dispatch = useDispatch()
    const hoverTime = useRef(null)
    const navigate = useNavigate()

    const _fch_user = async () => {
        const res = await window.electronAPI.fchUser({
            username: localStorage.getItem("username")
        })
        // console.log(res)
        setUser(res.user)
    }

    const handle_from_loc = (e) => {
        const value = e.target.value.toLowerCase()
        if (value === "") {
            setPosts(allPosts)
            return
        }
        const filteredPosts = allPosts.filter(post => post.from.toLowerCase().includes(value))
        setPosts(filteredPosts)
    }

    const handle_to_loc = (e) => {
        const value = e.target.value.toLowerCase()
        if (value === "") {
            setPosts(allPosts)
            return
        }
        const filteredPosts = allPosts.filter(post => post.to.toLowerCase().includes(value))
        setPosts(filteredPosts)
    }

    const handle_save_button = async () => {
        try {
            // console.log(editedUser)
            setEditMode(!editMode)
            setSelectedPost(editedUser)
            const res = await window.electronAPI.updateRide(editedUser)
            // console.log(res)
            _fch_Posts()
            if (res.status == 201)
                toast.success(res.msg)
            else
                toast.error(res.error)
        } catch (error) {
            console.log("Error : ", error)
        }
    }

    const handleCloseModal = () => {
        setSelectedPost(null);
    };

    const handle_edit_button = () => {
        setEditMode(!editMode)
        setEditedUser(selectedPost)
    }

    const handle_change = (field, value) => {
        setEditedUser((prev) => ({ ...prev, [field]: value }));
    }

    const handle_book = async (x) => {

        const res = await window.electronAPI.bookRide({
            username: localStorage.getItem("username"),
            bookedSeats,
            _id: x._id
        })
        if (res.status === 200) {
            // console.log("Ride booked successfully", res);
            setPosts(prevPosts => prevPosts.map(post => post._id === x._id ? { ...post, seats: post.seats - bookedSeats } : post));
            setSelectedPost({ ...selectedPost, seats: selectedPost.seats - bookedSeats });
            setBookedSeats(0)
            _fch_Posts()
            // _fchbooked_Rides()
            toast.success("Ride booked successfully")
        }
        else {
            toast.error(res.msg)
        }
    }

    const _fch_Posts = async () => {
        try {
            const res = await window.electronAPI.fchAllPost()
            dispatch(getallrides(res.data))
            // console.log(res)
        } catch (err) {
            console.error("Error fetching posts", err);
        }
    };

    const _chk_auth = async () => {
        try {
            const res = await window.electronAPI.checkAuth({ token: localStorage.getItem('token') })
            if (res.status == 200)
                setAuth(true)
        } catch (error) {
            console.log("token expired:", error)
            setAuth(false)
        }
    }

    useEffect(() => {
        // console.log("redux user",user)
        _chk_auth()
        _fch_user()
        _fch_Posts()
    }, [])

    return <>
        <div className="home-wrapper">
            <div className="home-content">
                <div className="to-and-from">
                    <input type="text" onChange={handle_from_loc} name="" placeholder=' From' id="" />
                    <input type="text" onChange={handle_to_loc} name="" placeholder=' To' id="" />
                </div>
                <div>
                    {selectedPost && (
                        <div className="post-modal-overlay">
                            <div className="post-modal">
                                {user.isAdmin && (editMode ? <button onClick={handle_save_button} className='admin-save-btn'>Save</button> : <button onClick={handle_edit_button} className='admin-edit-btn'>✏️</button>)}
                                <button className="close-btn" onClick={handleCloseModal}>✖</button>
                                {editMode ? <>
                                    <label>Name : </label>
                                    <input
                                        value={editedUser.firstName}
                                        onChange={(e) => { handle_change("firstName", e.target.value) }}
                                    />
                                    <input
                                        value={editedUser.lastName}
                                        onChange={(e) => { handle_change("lastName", e.target.value) }}
                                    />
                                </>
                                    : <h2>{selectedPost.firstName} {selectedPost.lastName}</h2>
                                }

                                {editMode ? <p>
                                    <label>Contact : </label>
                                    <input
                                        value={editedUser.contact}
                                        onChange={(e) => { handle_change("contact", e.target.value) }}
                                    /></p>
                                    : <p>📞 {selectedPost.contact}</p>
                                }

                                <p>🚗 {selectedPost.vehicle}</p>

                                {editMode ? <>
                                    <label>To--&gt;From : </label>
                                    <input
                                        value={editedUser.from}
                                        onChange={(e) => { handle_change("from", e.target.value) }}
                                    />
                                    <input
                                        value={editedUser.to}
                                        onChange={(e) => { handle_change("to", e.target.value) }}
                                    />
                                </>
                                    : <p>📍 {selectedPost.from} --&gt; {selectedPost.to}</p>
                                }

                                {editMode ? <p>
                                    <label>Date of Departure : </label>
                                    <input
                                        type='datetime-local'
                                        value={editedUser.date_time}
                                        onChange={(e) => { handle_change("date_time", e.target.value) }}
                                    /></p>
                                    : <p>
                                        🕒 {
                                            (() => {
                                                const d = new Date(selectedPost.date_time);
                                                const day = d.toLocaleDateString('en-US', { weekday: 'short' });
                                                const date = d.getDate().toString().padStart(2, '0');
                                                const month = d.toLocaleDateString('en-US', { month: 'short' });
                                                const year = d.getFullYear();
                                                const hour = d.getHours().toString().padStart(2, '0');
                                                const minute = d.getMinutes().toString().padStart(2, '0');
                                                return `${day}, ${date} ${month} ${year} at ${hour}:${minute}`;
                                            })()
                                        }
                                    </p>
                                }

                                {editMode ? <>
                                    <label>Seats : </label>
                                    <input
                                        type='number'
                                        value={editedUser.seats}
                                        min={editedUser.seats}
                                        disabled
                                        onChange={(e) => { handle_change("seats", e.target.value) }}
                                    />
                                </>
                                    : <p>👥 Seats Available: {selectedPost.seats}</p>
                                }

                                {!editMode && <p><input type="number" onChange={(e) => { setBookedSeats(e.target.value) }} placeholder='Select Seats' min={1} max={selectedPost.seats} /></p>}
                                {!editMode && <button onClick={() => handle_book(selectedPost)} className='book-now'>Book Now</button>}
                            </div>
                        </div>
                    )}



                    <div className="light-post-list">
                        {posts.map(post => (
                            <div
                                key={post._id}
                                className="light-post-item"
                                // onMouseEnter={() => handle_hover(post)}
                                // onMouseLeave={handle_leave}
                                onClick={() => setSelectedPost(post)}
                            >
                                <h2>{post.firstName} {post.lastName}</h2>
                                <p>📍 From: {post.from}</p>
                                <p>📍 To: {post.to}</p>
                                <p>
                                    🕒 {
                                        (() => {
                                            const d = new Date(post.date_time);
                                            const day = d.toLocaleDateString('en-US', { weekday: 'short' });
                                            const date = d.getDate().toString().padStart(2, '0');
                                            const month = d.toLocaleDateString('en-US', { month: 'short' });
                                            const year = d.getFullYear();
                                            const hour = d.getHours().toString().padStart(2, '0');
                                            const minute = d.getMinutes().toString().padStart(2, '0');
                                            return `${day}, ${date} ${month} ${year} at ${hour}:${minute}`;
                                        })()
                                    }
                                </p>
                            </div>
                        ))}
                    </div>

                </div>
            </div>
            {!auth && <AuthError />}
        </div>
    </>
}
export default Home