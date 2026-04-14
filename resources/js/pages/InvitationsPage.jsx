import { useEffect, useState } from 'react';
import api from '../api';

export default function InvitationsPage() {
    const [invitations, setInvitations] = useState([]);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/invitations');
            setInvitations(data.invitations);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const respond = async (invitationId, status) => {
        await api.post('/invite/respond', { invitation_id: invitationId, status });
        load();
    };

    return (
        <div className="section">
            <div className="section-hero">
                <div className="badge">Invitations</div>
                <h1 className="page-title">Manage requests</h1>
                <p className="section-subtitle">Accept, refuse, or review invitations from the people you play with.</p>
            </div>

            {loading && <div className="empty-state">Loading invitations...</div>}

            <div className="cards-grid cards-grid-tight">
                {invitations.map((invitation) => (
                    <article key={invitation.id} className="player-card-large glass-card">
                        <div className="player-card-head">
                            <div className="player-card-avatar">
                                {(invitation.sender?.name || 'P').slice(0, 2).toUpperCase()}
                            </div>
                            <div className="player-card-copy">
                                <strong>
                                    {invitation.sender?.name} → {invitation.receiver?.name}
                                </strong>
                                <span>{invitation.game?.name || 'Any game'}</span>
                            </div>
                            <span className="pill">{invitation.status}</span>
                        </div>

                        <p className="card-text">{invitation.message || 'No message provided.'}</p>

                        <div className="card-actions">
                            <span className="meta">{new Date(invitation.created_at).toLocaleDateString()}</span>
                            {invitation.status === 'pending' && (
                                <div className="action-row">
                                    <button className="btn" type="button" onClick={() => respond(invitation.id, 'accepted')}>
                                        Accept
                                    </button>
                                    <button className="btn-secondary" type="button" onClick={() => respond(invitation.id, 'refused')}>
                                        Refuse
                                    </button>
                                </div>
                            )}
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}
