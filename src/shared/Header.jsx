//Header.jsx
import {useAuth} from '../contexts/AuthContext.jsx'
import Navigation from './Navigation.jsx'
import {useNavigate} from 'react-router';
function Header() {
    const {isAuthenticated, logout} = useAuth()
    const navigate = useNavigate();
    async function handleLogout() {
            const result = await logout();
            if (result.success) {
                navigate('/login')
            } else {
                 console.error(result.error)
            }
            
        }
    return (
        <>
<h1>Todo List</h1>
<Navigation/>
{isAuthenticated && (
    <button onClick={handleLogout} >Logout</button>
)}
        </>
)
}

export default Header