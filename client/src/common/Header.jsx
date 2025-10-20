import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { FaCompass, FaPlus, FaHistory, FaUser } from 'react-icons/fa'
import { RiUserSettingsLine } from 'react-icons/ri';
import './Header.css'

const Header = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const [isExpanded, setIsExpanded] = useState(false)
    const [user,setUser]=useState({})
    

    const _fch_user = async () => {
        const res = await window.electronAPI.fchUser({
            username: localStorage.getItem("username")
        })
        // console.log(res)
        setUser(res.user)
    }

    const handleNavigate = (path) => {
        navigate(path)
    }

    const menuItems = [
        { path: '/home', icon: <FaCompass />, label: 'Explore' },
        { path: '/home/post', icon: <FaPlus />, label: 'Post' },
        { path: '/home/history', icon: <FaHistory />, label: 'History' },
        { path: '/home/profile', icon: <FaUser />, label: 'Profile' }
    ]

    useEffect(()=>{
        _fch_user()
    },[])

    return (<>
        <div
            className={`sidebar ${isExpanded ? 'expanded' : 'collapsed'}`}
            onMouseEnter={() => setIsExpanded(true)}
            onMouseLeave={() => setIsExpanded(false)}
        >
            {menuItems.map((item) => {
                const isActive = location.pathname === item.path

                return (<>
                    <div
                        key={item.path}
                        className="sidebar-item"
                        onClick={() => handleNavigate(item.path)}
                    >
                        <div
                            className={`icon ${isExpanded ? 'expanded' : 'collapsed'} ${isActive ? 'active' : ''}`}
                        >
                            {item.icon}
                        </div>
                        {isExpanded && <span className="label">{item.label}</span>}
                    </div>
                </>)
            })}
            
                    {user.isAdmin&&<div className='sidebar-item'>
                        <div onClick={()=>handleNavigate("/home/admin")}
                            className={`icon ${isExpanded ? 'expanded' : 'collapsed'}  ${location.pathname==="/home/admin"?'active':''}`}
                        >
                            {<RiUserSettingsLine />}
                        </div>
                        {isExpanded && <span className="label">{'Admin'}</span>}
                    </div>}
        </div>

    </>)
}

export default Header
