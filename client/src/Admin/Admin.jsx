import { useEffect, useState } from 'react'
import './Admin.css'
import { toast } from 'react-toastify'
const Admin = () => {
    const [users, setUsers] = useState([])
    const [selecteduser, setSelectedUser] = useState(null)
    const [booked, setBooked] = useState(null)
    const [posted, setPosted] = useState(null)
    const [post_div, set_Post] = useState(false)
    const [book_div, set_Book] = useState(false)

    const fchalluser = async () => {
        const res = await window.electronAPI.fchAllUser()
        // console.log(res)
        setUsers(res.users)
    }

    const handle_list_click = (user) => {
        // console.log(user)
        setSelectedUser(user)
        _fchbooked_Rides(user)
        _fchposted_Rides(user)
    }

    const _fchposted_Rides=async(user)=>{
        const res=await window.electronAPI.getPostedRides({username:user.username})
        setPosted(res.postedRides)
        // console.log(res)
    }

    const _fchbooked_Rides=async(user)=>{
        const res=await window.electronAPI.getBookedRides({username:user.username})
        setBooked(res.bookedRides)
        // console.log(res)
    }

    const handle_close = () => {
        setSelectedUser(null)
        setBooked(null)
        setPosted(null)
    }

    const handle_post_book_close = () => {
        // setBooked(null)
        // setPosted(null)
        set_Book(false)
        set_Post(false)
    }

    const handle_blacklist=async(user)=>{
        const res=await window.electronAPI.blacklist({_id:user._id})
        // console.log(res)
        setSelectedUser(prev => ({ ...prev, isBlocked: true }))
        fchalluser()
        toast.success("User Blocked Successfully")
    }

    const handle_unblock=async(user)=>{
        const res=await window.electronAPI.unblock({_id:user._id})
        // console.log(res)
        setSelectedUser(prev => ({ ...prev, isBlocked: false }))
        fchalluser()
        toast.success("User Unblocked Successfully")
    }


    useEffect(() => {
        fchalluser()
    }, [])
    return <>
        <div className="admin-wrapper">
            <div className="admin-content">
                <h2>Admin</h2>
                <div className="user-list">
                    <ul>
                        {users.map(user => (
                            <li onClick={() => handle_list_click(user)} key={user._id}>
                                <div className="left-side">
                                    {user.isAdmin ? <p>{user.firstName} {user.lastName}(Admin)</p> : <p>{user.firstName} {user.lastName}</p>}

                                    <p><i>{user.username}</i></p>
                                </div>
                                <div className='right-side'>
                                    <p>Joined :
                                        {user.created
                                            ? new Date(user.created).toLocaleString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })
                                            : "N/A"}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                    {selecteduser && <div className="post-modal-overlay booked-ride-overlay">
                    <div className="post-modal booked-ride-modal">
                        <button className="close-btn" onClick={handle_close} >✖</button>
                        <h2>{selecteduser.firstName} {selecteduser.lastName}</h2>
                        <p>{selecteduser.username}</p>
                        <p>{selecteduser.contact}</p>
                        <p>{selecteduser.currentAdd}</p>
                        <p>{selecteduser.email}</p>
                        <p>{selecteduser.created
                            ? new Date(selecteduser.created).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            }) : "N/A"}</p>
                        <p>{selecteduser.isAdmin}</p>
                        <p onClick={() => set_Post(true)}>Booked Rides ➡️</p>
                        <p onClick={() => set_Book(true)}>Posted Rides ➡️</p>
                        {selecteduser.isBlocked ? <button onClick={() => { handle_unblock(selecteduser) }}>Unblock</button> : <button disabled={localStorage.getItem("username") === selecteduser.username} onClick={() => { handle_blacklist(selecteduser) }}>Blacklist</button>}
                    </div>
                </div>}
                {post_div && <div className="post-modal-overlay">
                    <div className="post-modal">
                        <button className='close-btn' onClick={handle_post_book_close}>✖</button>
                        <ul>
                            {booked.map(rides => (
                                <li>
                                    <p>{rides.rideDetails.firstName}</p>
                                    <p>{rides.rideDetails.to} -&gt; {rides.rideDetails.from}</p>
                                    <p>Seats Booked : {rides.seats}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>}
                {book_div && <div className="post-modal-overlay">
                    <div className="post-modal">
                        <button className='close-btn' onClick={handle_post_book_close}>✖</button>
                        <ul>
                            {posted.map(rides => (
                                <li>
                                    <p>{rides.firstName} {rides.lastName}</p>
                                    <p>{rides.to} -&gt; {rides.from}</p>
                                    <p>Seats Posted : {rides.totalSeats}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>}
                </div>
            </div>
        </div>
    </>
}
export default Admin