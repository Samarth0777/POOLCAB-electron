import { useEffect, useState } from "react";
import "../Profile/Profile.css"
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import AuthError from "../Error/AuthError";
import { FaPowerOff } from "react-icons/fa";
import { MdPowerSettingsNew } from "react-icons/md";
import { setuser } from "../store/userSlice";


const Profile = () => {
    const dispatch=useDispatch()
    const navigate = useNavigate()
    const [auth, setAuth] = useState(false)
    const [editMode, setEditMode] = useState(false);
    const [newVehicle, setNewVehicle] = useState("");
    const [user, setUser] = useState({
        firstName: "Guest",
        lastName: "",
        email: "",
        contact: "",
        currentAdd: "",
        username: "guest",
        avlVehicle: [],
        created: "N/A"
    });


    //logout function....
    const handle_logout = () => {
        localStorage.removeItem("token")
        localStorage.removeItem("username")
        localStorage.removeItem("i18nextLng")
        dispatch(setuser({}))
        toast.success("Logged out successfully")
        navigate('/')
    }

    //update profile....
    const updateProfile = async () => {
        const res = await window.electronAPI.updateprofile(user)
        console.log(res)
        // console.log(user)
        if (res.status == 200) {
            toast.success(res.msg)
            setEditMode((prev) => !prev)
        }
        else
            toast.error(res.error)
    }

    const [showAllVehicles, setShowAllVehicles] = useState(false);

    const renderVehicles = () => {
        if (!user.avlVehicle || user.avlVehicle.length === 0) return "None";
        const maxDisplay = 3;
        if (showAllVehicles || user.avlVehicle.length <= maxDisplay) {
            return user.avlVehicle.join(", ");
        }
        return (
            <>
                {user.avlVehicle.slice(0, maxDisplay).join(", ")}
                {" "}
                <button
                    className="see-more-btn"
                    style={{ marginLeft: "8px", fontSize: "0.9em" }}
                    onClick={() => setShowAllVehicles(true)}
                >
                    See More
                </button>
            </>
        );
    };


    const handleChange = (field, value) => {
        setUser((prev) => ({ ...prev, [field]: value }));
    };

    const _chkAuth = async () => {
        const res = await axios.get("http://localhost:200/api/poolcab/v1/user/checkauth",
            {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                }
            }
        )
        if (res.status === 200)
            setAuth(true)

    }

    const handleAddVehicle = () => {
        if (newVehicle.trim()) {
            handleChange("avlVehicle", [...user.avlVehicle, newVehicle.trim()]);
            setNewVehicle("");
        }
    };

    const handleDeleteVehicle = (index) => {
        const updatedVehicles = user.avlVehicle.filter((_, i) => i !== index);
        handleChange("avlVehicle", updatedVehicles);
    };

    const _fch_user = async () => {
        const res = await window.electronAPI.fchUser({
            username: localStorage.getItem("username")
        })
        // console.log(res)
        setUser(res.user)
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
        // _chkAuth()
        _fch_user()
        _chk_auth()
    }, [])
    return (<>
        <div className="profile-wrapper">
            <div className="profile-content">
                        <button className="logout-btn" onClick={handle_logout}><MdPowerSettingsNew/></button>
                <h2>Profile - <i>{user.firstName}</i> </h2>
                {editMode ? <button className="save-button" onClick={updateProfile}>Save</button > : <button className="edit-button" onClick={() => setEditMode((prev) => !prev)}>Edit</button>}

                <div className="profile-grid">
                    <div className="profile-label">Full Name : </div>
                    <div className="value">
                        {editMode ? (
                            <>
                                <input
                                    type="text"
                                    value={user.firstName}
                                    onChange={(e) => handleChange("firstName", e.target.value)}
                                    placeholder="First Name"
                                    disabled
                                />
                                <input
                                    type="text"
                                    value={user.lastName}
                                    onChange={(e) => handleChange("lastName", e.target.value)}
                                    placeholder="Last Name"
                                    disabled
                                />
                            </>
                        ) : (
                            `${user.firstName} ${user.lastName}`
                        )}
                    </div>

                    <div className="profile-label">Username :</div>
                    <div className="value">
                        {editMode ? (
                            <input
                                type="text"
                                value={user.username}
                                disabled
                                onChange={(e) => handleChange("email", e.target.value)}
                            />
                        ) : (
                            user.username
                        )}
                    </div>

                    <div className="profile-label">Email :</div>
                    <div className="value">
                        {editMode ? (
                            <input
                                type="email"
                                value={user.email}
                                disabled
                                onChange={(e) => handleChange("email", e.target.value)}
                            />
                        ) : (
                            user.email
                        )}
                    </div>

                    <div className="profile-label">Contact :</div>
                    <div className="value">
                        {editMode ? (
                            <input
                                type="text"
                                value={user.contact}
                                onChange={(e) => handleChange("contact", e.target.value)}
                            />
                        ) : (
                            user.contact || "N/A"
                        )}
                    </div>

                    <div className="profile-label">Address :</div>
                    <div className="value">
                        {editMode ? (
                            <textarea
                                rows={2}
                                value={user.currentAdd}
                                onChange={(e) => handleChange("currentAdd", e.target.value)}
                            />
                        ) : (
                            user.currentAdd || "N/A"
                        )}
                    </div>

                    {/* <div className="profile-label">Joined:</div>
                <div className="value">{user.created}</div> */}

                    <div className="profile-label">Vehicle :</div>
                    <div className="value">
                        {editMode ? (
                            <>
                                <div>
                                    {user.avlVehicle.length > 0 ? (
                                        user.avlVehicle.map((v, idx) => (
                                            <span key={idx} style={{ marginRight: "8px" }}>
                                                {v}
                                                <button
                                                    style={{
                                                        marginLeft: "4px",
                                                        color: "red",
                                                        border: "none",
                                                        background: "none",
                                                        cursor: "pointer",
                                                        fontSize: "1em"
                                                    }}
                                                    onClick={() => handleDeleteVehicle(idx)}
                                                    title="Delete"
                                                >
                                                    ×
                                                </button>
                                            </span>
                                        ))
                                    ) : "None"}
                                </div>
                                <div className="add-vehicle-row">
                                    <input
                                        type="text"
                                        value={newVehicle}
                                        onChange={(e) => setNewVehicle(e.target.value)}
                                        placeholder="Add new vehicle"
                                    />
                                    <button className="add-vehicle-btn" onClick={handleAddVehicle}>
                                        + Add Vehicle
                                    </button>
                                </div>
                            </>
                        ) : (
                            renderVehicles()
                        )}
                    </div>

                </div>
            </div>
            {!auth&&<AuthError/>}
        </div>
    </>
    );
};

export default Profile;
