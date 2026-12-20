import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

export default function MyRegistrationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/registrations/me');
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load registrations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  async function handleCancel(id) {
    setActionMsg('');
    try {
      await apiRequest(`/registrations/${id}/cancel`, { method: 'PATCH' });
      setActionMsg('Registration cancelled.');
      loadRegistrations();
    } catch (err) {
      setError(err.message || 'Could not cancel registration');
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>My Registrations</h1>
          <p className="muted">Track your event RSVPs and recruitment interview slots.</p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}
      {actionMsg && <p className="msg-ok">{actionMsg}</p>}

      {loading ? (
        <p className="muted">Loading your registrations...</p>
      ) : items.length === 0 ? (
        <div className="card">You haven’t registered for any events or drives yet.</div>
      ) : (
        <div className="grid">
          {items.map((reg) => {
            const post = reg.postId;
            return (
              <article key={reg._id} className="card post-card">
                <div className="post-meta">
                  <span className={`badge badge-${post?.type || 'event'}`}>
                    {reg.kind === 'interview_slot' ? 'Interview Slot' : 'Event RSVP'}
                  </span>
                  <span className="muted">{post?.clubId?.name || 'Club'}</span>
                </div>

                <h2>{post?.title || 'Post removed'}</h2>

                <ul className="details-list">
                  <li>
                    <strong>Status:</strong> <span className="status-pill">{reg.status}</span>
                  </li>
                  {post?.type === 'event' ? (
                    <>
                      <li>
                        <strong>Date:</strong>{' '}
                        {post.eventDate ? new Date(post.eventDate).toLocaleString() : 'TBA'}
                      </li>
                      <li>
                        <strong>Venue:</strong> {post.venue || 'TBA'}
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <strong>Role:</strong> {post?.roleTitle || '—'}
                      </li>
                      <li>
                        <strong>Interviews:</strong> {post?.interviewWindow || '—'}
                      </li>
                    </>
                  )}
                  {reg.note && (
                    <li>
                      <strong>Your Note:</strong> {reg.note}
                    </li>
                  )}
                </ul>

                {reg.status !== 'cancelled' && reg.status !== 'rejected' && (
                  <div className="card-footer">
                    <button type="button" onClick={() => handleCancel(reg._id)}>
                      Cancel Registration
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}