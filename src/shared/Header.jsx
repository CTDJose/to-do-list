import {useAuth} from '../contexts/AuthContext.jsx'
import Navigation from './Navigation.jsx'
import {useNavigate} from 'react-router';
import styles from '../Header.module.css'
function Header({theme, setTheme}) {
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
    function handleThemeToggle () {
        if (theme === "light") 
        {
            setTheme("dark");
        }
        else {
            setTheme("light");
        }
        
        
    }
    return (
        <>
        <div className={styles.headerFormat}>
<h1 className={styles.classname}>Todo List</h1>

<button onClick={handleThemeToggle} className={`${theme === 'dark' ? styles.buttonTrackDark: styles.buttonTrackLight}
    ${styles.buttonTrackFormat}`
}> <span className={styles.buttonThumb} /></button>
</div>
<Navigation/>
{isAuthenticated && (
    <button onClick={handleLogout} >Logout</button>
)}


        
        </>
)
}

export default Header