//Logoff.jsx
import { useAuth } from '../contexts/AuthContext.jsx'
import {useNavigate} from 'react-router';
function Logoff() {
    const { logout } = useAuth()
    const navigate = useNavigate();

    async function handleLogout() {
        const result = await logout()
         
        if (result.success) {
            navigate('/login');
        }
        else {
            console.error(result.error)
        }
    }

    return (
        <button onClick={handleLogout}>
            Log Out
        </button>
    )
}

export default Logoff
