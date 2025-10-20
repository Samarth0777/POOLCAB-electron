import { Outlet } from "react-router-dom"
import Header from "./common/Header"

const Applayout=()=>{
    return<>
        <Header/>
        <Outlet/>
    </>
}

export default Applayout