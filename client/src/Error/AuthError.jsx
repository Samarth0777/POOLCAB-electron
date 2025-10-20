import { useNavigate } from 'react-router-dom'
import './AuthError.css'
const AuthError=()=>{
    const navigate=useNavigate()
    return<>
        <div className="auth-error-wrapper">
            <div className="auth-error-content">
                <h2>Token Expired login again...</h2>
                <button className='auth-login-btn' onClick={()=>{navigate("/")}} >Login</button>
            </div>
        </div>
    </>
}

export default AuthError