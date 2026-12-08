import { Link } from 'react-router-dom';
export default function NotFound() {
  return <div className="stack"><h1>Page not found</h1><Link to="/">Go to the start page</Link></div>;
}
