import { useEffect, useState } from 'react';
import '../History/History.css'
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AuthError from '../Error/AuthError';
const History = () => {
    // const [bookedRides, setBookedRides] = useState([]);
    // const [postedRides, setPostedRides] = useState([]);
    const [selectedBookedRide, setSelectedBookedRide] = useState(null)
    const [selectedPostedRide, setSelectedPostedRide] = useState(null)
    const [bookedRides, setBookedRides] = useState([])
    const [postedRides, setPostedRides] = useState([])
    const [auth, setAuth] = useState(false)
    const navigate = useNavigate()

    const getbookedrides = async () => {
        const res = await window.electronAPI.getbookedrides({ username: localStorage.getItem("username") })
        // console.log(res);
        setBookedRides(res.bookedRides)
    }

    const getpostedrides = async () => {
        const res = await window.electronAPI.getpostedrides({ username: localStorage.getItem("username") })
        // console.log(res)
        setPostedRides(res.postedRides)
    }

    const _chk_auth=async()=>{
        try {
            const res=await window.electronAPI.checkAuth({token:localStorage.getItem('token')})
                if(res.status==200)
                    setAuth(true)
        } catch (error) {
            console.log("token expired:",error)
            setAuth(false)
        }
    }

    useEffect(() => {
        getbookedrides()
        getpostedrides()
        _chk_auth()
    }, [])

    return <>
        <div className="history-wrapper">
            <div className="history-content">
                <h2>Ride History</h2>
                <h3>Booked Rides</h3>
                {selectedBookedRide && <div className="post-modal-overlay">
                    <div className="post-modal">
                        <button className="close-btn" onClick={() => setSelectedBookedRide(null)} >✖</button>
                        <h2>Posted By : {selectedBookedRide.rideDetails.firstName} {selectedBookedRide.rideDetails.lastName}</h2>
                        <p>Contact : {selectedBookedRide.rideDetails.contact}</p>
                        <p>From : {selectedBookedRide.rideDetails.from}</p>
                        <p>To : {selectedBookedRide.rideDetails.to}</p>
                        <p>Date : {
                            (() => {
                                const d = new Date(selectedBookedRide.rideDetails.date_time);
                                const day = d.toLocaleDateString('en-US', { weekday: 'short' });
                                const date = d.getDate().toString().padStart(2, '0');
                                const month = d.toLocaleDateString('en-US', { month: 'short' });
                                const year = d.getFullYear();
                                const hour = d.getHours().toString().padStart(2, '0');
                                const minute = d.getMinutes().toString().padStart(2, '0');
                                return `${day}, ${date} ${month} ${year} at ${hour}:${minute}`;
                            })()
                        }</p>
                        <p>Passengers : </p>
                        {selectedBookedRide.rideDetails.bookedBy.map((passenger, index) => (
                            <p key={index}>{passenger.firstName}({passenger.bookedSeats} Seats)</p>
                        ))}
                        <p>Seats Booked(You): {selectedBookedRide.seats}</p>
                    </div>
                </div>}

                <div className="booked-list">
                    {bookedRides.map((rideObj, index) => (
                        <div className="booked-item" key={index} onClick={() => setSelectedBookedRide(rideObj)}>
                            <p>From: {rideObj.rideDetails.from}</p>
                            <p>To: {rideObj.rideDetails.to}</p>
                            <p>
                                Date : {
                                    (() => {
                                        const d = new Date(rideObj.rideDetails.date_time);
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
                            <p>Seats Booked: {rideObj.seats}</p>
                        </div>
                    ))}
                </div>


                <h3>Posted Rides</h3>
                {selectedPostedRide && <div className="post-modal-overlay">
                    <div className="post-modal">
                        <button className="close-btn" onClick={() => setSelectedPostedRide(null)} >✖</button>
                        <h2>Posted By: Me</h2>
                        <p>Contact : {selectedPostedRide.contact}</p>
                        <p>From : {selectedPostedRide.from}</p>
                        <p>To : {selectedPostedRide.to}</p>
                        <p>
                            Date : {
                                (() => {
                                    const d = new Date(selectedPostedRide.date_time);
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
                        <p>Passengers :</p>
                        {selectedPostedRide.bookedBy.map((passenger, index) => (
                            <p key={index}>{passenger.firstName}({passenger.bookedSeats} Seats)</p>))}

                        <p>Seats Posted : {selectedPostedRide.totalSeats}</p>
                    </div>
                </div>}

                <div className="posted-list">
                    {postedRides.map((rideObj, index) => (
                        <div className="booked-item" key={index} onClick={() => setSelectedPostedRide(rideObj)}>
                            <p>From: {rideObj.from}</p>
                            <p>To: {rideObj.to}</p>
                            <p>
                                Date : {
                                    (() => {
                                        const d = new Date(rideObj.date_time);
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
                            <p>Seats Posted: {rideObj.totalSeats}</p>
                        </div>
                    )
                    )}
                </div>
            </div>
            {!auth&&<AuthError/>}
        </div>
    </>
}
export default History