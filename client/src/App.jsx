import {createBrowserRouter, RouterProvider} from 'react-router-dom'
import './App.css'
import Login from './Login/Login'
import {ToastContainer, toast} from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css';
import Applayout from './AppLayout';
import Home from './Home/Home';
import Post from './Post/Post';
import History from './History/History';
import Profile from './Profile/Profile';
import Admin from './Admin/Admin';
import Signup from './Signup/Signup';

function App() {
  const router = createBrowserRouter([
    {
      path: '/',
      element: <Login />,
    },
    {
      path:'/signup',
      element:<Signup/>
    },
    {
      path:"/home",
      element:<Applayout/>,
      children:[
        {
          path:"/home",
          element:<Home/>
        },
        {
          path:"/home/post",
          element:<Post/>
        },
        {
          path:"/home/history",
          element:<History/>
        },
        {
          path:"/home/profile",
          element:<Profile/>
        },
        {
          path:"/home/admin",
          element:<Admin/>
        }
      ]
    }
  ])


  return (
    <>
      <RouterProvider router={router} />
      <ToastContainer position='top-right' />
    </>
  )
}

export default App
