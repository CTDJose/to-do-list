//NotFoundPage.jsx
import {Link} from 'react-router';
function NotFoundPage () {
    return (
        <>
        <h1>404 Error</h1>
        <Link to="/">Home</Link>
        <Link to="/todos">Todos</Link>
        <Link to="/about">About</Link>
        </>
    );
}
export default NotFoundPage;