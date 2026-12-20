import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AdminConsolePage() {
  const { user, updateSession } = useAuth();

  // Create Club state
  const [clubForm, setClubForm] = useState({
    name: '',
    description: '',
    contactEmail: user?.email || '',
  });

  // Create Post state
  const [postForm, setPostForm] = useState({
    type: 'event',
    title: '',
    description: '',
    deadline: '',
    eventDate: '',
    venue: '',
    maxSeats: '50',
    roleTitle: '',
    interviewWindow: '',
    eligibilityNotes: '',
  });

  // Club posts & applicants state
  const [posts, setPosts] = useState([]);
  const [selectedPostId, setSelectedPostId] = useState('');
  const [applicants, setApplicants] = useState([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const loadMyPosts = useCallback(async () => {
    if (!user?.clubId) return;
    try {
      const res = await apiRequest(`/posts?clubId=${user.clubId}&status=all`);
      const list = res.data || [];
      setPosts(list);
      if (list.length > 0 && !selectedPostId) {
        setSelectedPostId(list[0]._id);
      }
    } catch (err) {
      setError(err.message || 'Failed to load club posts');
    }
  }, [user?.clubId, selectedPostId]);

  const loadApplicants = useCallback(async (postId) => {
    if (!postId) {
      setApplicants([]);
      return;
    }
    try {
      const res = await apiRequest(`/registrations/post/${postId}`);
      setApplicants(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load applicants');
    }
  }, []);

  useEffect(() => {
    loadMyPosts();
  }, [loadMyPosts]);

  useEffect(() => {
    if (selectedPostId) {
      loadApplicants(selectedPostId);
    }
  }, [selectedPostId, loadApplicants]);

  async function handleCreateClub(e) {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const res = await apiRequest('/clubs', {
        method: 'POST',
        body: clubForm,
      });
      updateSession(res.token, { ...user, clubId: res.data._id });
      setMsg(`Club "${res.data.name}" created!`);
    } catch (err) {
      setError(err.message || 'Failed to create club');
    }
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    setError('');
    setMsg('');
    try {
      const payload = {
        type: postForm.type,
        title: postForm.title,
        description: postForm.description,
        deadline: new Date(postForm.deadline).toISOString(),
        status: 'published',
      };

      if (postForm.type === 'event') {
        payload.eventDate = new Date(postForm.eventDate).toISOString();
        payload.venue = postForm.venue;
        payload.maxSeats = postForm.maxSeats ? Number(postForm.maxSeats) : null;
      } else {
        payload.roleTitle = postForm.roleTitle;
        payload.interviewWindow = postForm.interviewWindow;
        payload.eligibilityNotes = postForm.eligibilityNotes;
      }

      const res = await apiRequest('/posts', { method: 'POST', body: payload });
      setMsg(`Published "${res.data.title}"!`);
      setPostForm((prev) => ({
        ...prev,
        title: '',
        description: '',
        deadline: '',
        eventDate: '',
        venue: '',
        roleTitle: '',
        interviewWindow: '',
        eligibilityNotes: '',
      }));
      setSelectedPostId(res.data._id);
      loadMyPosts();
    } catch (err) {
      setError(err.message || 'Failed to publish post');
    }
  }

  async function handleStatusChange(registrationId, status) {
    setError('');
    setMsg('');
    try {
      await apiRequest(`/registrations/${registrationId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      setMsg(`Updated status to "${status}".`);
      loadApplicants(selectedPostId);
    } catch (err) {
      setError(err.message || 'Failed to update status');
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Club Admin Console</h1>
          <p className="muted">Publish events, open recruitment drives, and review applicants.</p>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}
      {msg && <p className="msg-ok">{msg}</p>}

      {!user?.clubId ? (
        <div className="card">
          <h2>Create Your Club First</h2>
          <form onSubmit={handleCreateClub} className="form-grid">
            <label>
              Club Name
              <input
                type="text"
                required
                value={clubForm.name}
                onChange={(e) => setClubForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="AIML Innovators Club"
              />
            </label>
            <label>
              Contact Email
              <input
                type="email"
                required
                value={clubForm.contactEmail}
                onChange={(e) => setClubForm((p) => ({ ...p, contactEmail: e.target.value }))}
              />
            </label>
            <label>
              Description
              <textarea
                rows={3}
                value={clubForm.description}
                onChange={(e) => setClubForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="What your club builds and hosts..."
              />
            </label>
            <button type="submit">Create Club</button>
          </form>
        </div>
      ) : (
        <div className="grid">
          <div className="card">
            <h2>Publish Event / Recruitment</h2>
            <form onSubmit={handleCreatePost} className="form-grid">
              <label>
                Type
                <select
                  value={postForm.type}
                  onChange={(e) => setPostForm((p) => ({ ...p, type: e.target.value }))}
                >
                  <option value="event">Event</option>
                  <option value="recruitment">Recruitment</option>
                </select>
              </label>

              <label>
                Title
                <input
                  type="text"
                  required
                  value={postForm.title}
                  onChange={(e) => setPostForm((p) => ({ ...p, title: e.target.value }))}
                />
              </label>

              <label>
                Description
                <textarea
                  rows={3}
                  required
                  value={postForm.description}
                  onChange={(e) => setPostForm((p) => ({ ...p, description: e.target.value }))}
                />
              </label>

              <label>
                Registration Deadline
                <input
                  type="datetime-local"
                  required
                  value={postForm.deadline}
                  onChange={(e) => setPostForm((p) => ({ ...p, deadline: e.target.value }))}
                />
              </label>

              {postForm.type === 'event' ? (
                <>
                  <label>
                    Event Date
                    <input
                      type="datetime-local"
                      required
                      value={postForm.eventDate}
                      onChange={(e) => setPostForm((p) => ({ ...p, eventDate: e.target.value }))}
                    />
                  </label>
                  <label>
                    Venue
                    <input
                      type="text"
                      required
                      value={postForm.venue}
                      onChange={(e) => setPostForm((p) => ({ ...p, venue: e.target.value }))}
                    />
                  </label>
                  <label>
                    Max Seats
                    <input
                      type="number"
                      min="1"
                      value={postForm.maxSeats}
                      onChange={(e) => setPostForm((p) => ({ ...p, maxSeats: e.target.value }))}
                    />
                  </label>
                </>
              ) : (
                <>
                  <label>
                    Role Title
                    <input
                      type="text"
                      required
                      value={postForm.roleTitle}
                      onChange={(e) => setPostForm((p) => ({ ...p, roleTitle: e.target.value }))}
                    />
                  </label>
                  <label>
                    Interview Window
                    <input
                      type="text"
                      required
                      value={postForm.interviewWindow}
                      onChange={(e) =>
                        setPostForm((p) => ({ ...p, interviewWindow: e.target.value }))
                      }
                      placeholder="e.g., Jan 12–14, 4:00 PM – 6:00 PM"
                    />
                  </label>
                  <label>
                    Eligibility Notes
                    <input
                      type="text"
                      value={postForm.eligibilityNotes}
                      onChange={(e) =>
                        setPostForm((p) => ({ ...p, eligibilityNotes: e.target.value }))
                      }
                    />
                  </label>
                </>
              )}

              <button type="submit">Publish Post</button>
            </form>
          </div>

          <div className="card">
            <h2>Review Applicants</h2>
            {posts.length === 0 ? (
              <p className="muted">No posts published yet.</p>
            ) : (
              <>
                <label>
                  Select Post
                  <select
                    value={selectedPostId}
                    onChange={(e) => setSelectedPostId(e.target.value)}
                  >
                    {posts.map((p) => (
                      <option key={p._id} value={p._id}>
                        [{p.type}] {p.title}
                      </option>
                    ))}
                  </select>
                </label>

                {applicants.length === 0 ? (
                  <p className="muted">No registrations for this post yet.</p>
                ) : (
                  <ul className="details-list">
                    {applicants.map((app) => (
                      <li key={app._id} className="applicant-row">
                        <div>
                          <strong>{app.studentId?.name}</strong> ({app.studentId?.email})
                          <div className="muted">
                            {app.studentId?.department} · Year {app.studentId?.year}
                          </div>
                        </div>
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                        >
                          <option value="registered">registered</option>
                          <option value="shortlisted">shortlisted</option>
                          <option value="selected">selected</option>
                          <option value="rejected">rejected</option>
                        </select>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}