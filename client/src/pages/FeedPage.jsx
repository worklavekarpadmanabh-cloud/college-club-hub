import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function FeedPage() {
  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [clubFilter, setClubFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({});
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({ status: 'published' });
      if (typeFilter !== 'all') params.set('type', typeFilter);
      if (clubFilter !== 'all') params.set('clubId', clubFilter);
      if (search.trim()) params.set('q', search.trim());

      const [postsRes, clubsRes] = await Promise.all([
        apiRequest(`/posts?${params.toString()}`),
        apiRequest('/clubs'),
      ]);

      setPosts(postsRes.data || []);
      setClubs(clubsRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load feed');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, clubFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleRegister(post) {
    setFeedback((prev) => ({ ...prev, [post._id]: { type: 'info', text: 'Submitting...' } }));

    try {
      const res = await apiRequest('/registrations', {
        method: 'POST',
        body: { postId: post._id },
      });

      const label =
        res.data?.kind === 'interview_slot' ? 'Interview slot booked' : 'RSVP confirmed';
      setFeedback((prev) => ({ ...prev, [post._id]: { type: 'ok', text: label } }));
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [post._id]: { type: 'err', text: err.message || 'Registration failed' },
      }));
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Events & Recruitment Feed</h1>
          <p className="muted">
            Browse upcoming club workshops, hackathons, and recruitment drives.
          </p>
        </div>
      </div>

      <div className="filters-bar">
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">All Types</option>
          <option value="event">Events</option>
          <option value="recruitment">Recruitment</option>
        </select>

        <select value={clubFilter} onChange={(e) => setClubFilter(e.target.value)}>
          <option value="all">All Clubs</option>
          {clubs.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, role, or description..."
        />
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p className="muted">Loading posts...</p>
      ) : posts.length === 0 ? (
        <div className="card">No published events or recruitment drives match your filters.</div>
      ) : (
        <div className="grid">
          {posts.map((post) => {
            const deadlinePassed = new Date(post.deadline).getTime() < Date.now();
            const statusMsg = feedback[post._id];

            return (
              <article key={post._id} className="card post-card">
                <div className="post-meta">
                  <span className={`badge badge-${post.type}`}>
                    {post.type === 'recruitment' ? 'Recruitment' : 'Event'}
                  </span>
                  <span className="muted">{post.clubId?.name || 'Club'}</span>
                </div>

                <h2>{post.title}</h2>
                <p>{post.description}</p>

                {post.type === 'event' ? (
                  <ul className="details-list">
                    <li>
                      <strong>Date:</strong>{' '}
                      {post.eventDate ? new Date(post.eventDate).toLocaleString() : 'TBA'}
                    </li>
                    <li>
                      <strong>Venue:</strong> {post.venue || 'TBA'}
                    </li>
                    {post.maxSeats && (
                      <li>
                        <strong>Capacity:</strong> {post.maxSeats} seats
                      </li>
                    )}
                  </ul>
                ) : (
                  <ul className="details-list">
                    <li>
                      <strong>Role:</strong> {post.roleTitle}
                    </li>
                    <li>
                      <strong>Interviews:</strong> {post.interviewWindow}
                    </li>
                    {post.eligibilityNotes && (
                      <li>
                        <strong>Eligibility:</strong> {post.eligibilityNotes}
                      </li>
                    )}
                  </ul>
                )}

                <p className="deadline">
                  Deadline: {new Date(post.deadline).toLocaleString()}
                  {deadlinePassed ? ' (Closed)' : ''}
                </p>

                <div className="card-footer">
                  {!user ? (
                    <Link to="/auth" className="btn-link">
                      Login as Student to Register
                    </Link>
                  ) : user.role === 'student' ? (
                    <button
                      type="button"
                      disabled={deadlinePassed || statusMsg?.type === 'ok'}
                      onClick={() => handleRegister(post)}
                    >
                      {post.type === 'recruitment' ? 'Apply / Book Slot' : 'RSVP Event'}
                    </button>
                  ) : (
                    <span className="muted">Club admin view</span>
                  )}

                  {statusMsg && (
                    <span className={`msg-${statusMsg.type}`}>{statusMsg.text}</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}