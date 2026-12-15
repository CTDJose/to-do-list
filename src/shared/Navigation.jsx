import {NavLink} from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import styles from '../Navigation.module.css'

const navLinkStyle = ({isActive}) => (
     isActive ? (
        {fontWeight: 'bold',
        textDecoration: 'underline'}
    ): (
         {fontWeight: 'normal',
         textDecoration: 'none'}
    )
);

function Navigation() {
    const {isAuthenticated} = useAuth();
    return(
        <nav className={styles.classname}>
            <ul className={styles.formatOfNav}>
                <li>
                    <NavLink to="/about" style={navLinkStyle} className={`${styles.boxNavLinkBorder} ${styles.navigationLinkColorStyle}`}>About</NavLink>
                </li>


                {isAuthenticated && (
                       <>
                       <li>
                    <NavLink to ="/todos" style={navLinkStyle}  className={`${styles.boxNavLinkBorder} ${styles.navigationLinkColorStyle}`}>Todos</NavLink>
                       </li>

                        <li>
                    <NavLink to ="/profile" style={navLinkStyle} className={`${styles.boxNavLinkBorder} ${styles.navigationLinkColorStyle}`}>Profile</NavLink>
                       </li>
                       </>
                )}

                {!isAuthenticated && (
                    <li>
                        <NavLink to="/login" style={navLinkStyle} className={`${styles.boxNavLinkBorder} ${styles.navigationLinkColorStyle}`}>Login</NavLink>
                    </li>
                )}
                
            </ul>
        </nav>
    )
}
export default Navigation;
