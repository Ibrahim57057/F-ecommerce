import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="misc-page">
      <h1>404</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn--ghost-gold">Back to home</Link>
    </div>
  );
}
