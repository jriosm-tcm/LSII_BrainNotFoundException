import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="dashboard-page not-found-page">
      <h1>Page not found</h1>
      <p className="dashboard-subtitle">The page you requested does not exist.</p>
      <Link className="studio-link" to="/">
        ← Back to explore
      </Link>
    </section>
  );
}
