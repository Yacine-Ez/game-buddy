import { useEffect, useMemo, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function ChatPage() {
    const { user } = useAuth();
    const [players, setPlayers] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState('');
    const [messages, setMessages] = useState([]);
    const [content, setContent] = useState('');

    const loadPlayers = async () => {
        const { data } = await api.get('/players');
        const others = data.players.filter((player) => player.user?.id !== user?.id);
        setPlayers(others);
        setSelectedUserId((current) => current || others[0]?.user?.id || '');
    };

    const loadMessages = async (conversationUserId) => {
        if (!conversationUserId) {
            setMessages([]);
            return;
        }

        const { data } = await api.get('/messages', { params: { user_id: conversationUserId } });
        setMessages(data.messages);
    };

    useEffect(() => {
        loadPlayers();
    }, []);

    useEffect(() => {
        loadMessages(selectedUserId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedUserId]);

    const selectedPlayer = useMemo(
        () => players.find((player) => String(player.user?.id) === String(selectedUserId)),
        [players, selectedUserId]
    );

    const send = async (event) => {
        event.preventDefault();
        if (!selectedUserId || !content.trim()) {
            return;
        }

        await api.post('/messages', {
            receiver_id: selectedUserId,
            content,
        });

        setContent('');
        loadMessages(selectedUserId);
    };

    return (
        <div className="section">
            <div className="section-hero">
                <div className="badge">Chat</div>
                <h1 className="page-title">Simple conversation</h1>
                <p className="section-subtitle">Pick a player and start organizing a match in a lightweight chat.</p>
            </div>

            <div className="chat-layout">
                <aside className="panel chat-people-panel">
                    <div className="preview-top">
                        <div>
                            <h2 className="section-title" style={{ fontSize: '1.35rem' }}>Players</h2>
                            <p className="muted">Choose a teammate or rival.</p>
                        </div>
                        <span className="pill">{players.length}</span>
                    </div>

                    <div className="chat-people-list">
                        {players.length === 0 && <div className="empty-state">No players available.</div>}
                        {players.map((player) => {
                            const active = String(selectedUserId) === String(player.user.id);
                            const initials = player.user?.name?.slice(0, 2)?.toUpperCase() || 'PL';
                            const gamesLabel = player.games?.slice(0, 2).map((game) => game.name).join(' · ') || 'No games selected';

                            return (
                                <button
                                    key={player.user.id}
                                    type="button"
                                    className={`player-card ${active ? 'active' : ''}`}
                                    onClick={() => setSelectedUserId(player.user.id)}
                                >
                                    <div className="player-card-avatar">{initials}</div>
                                    <div className="player-card-copy">
                                        <strong>{player.user.name}</strong>
                                        <span>{gamesLabel}</span>
                                    </div>
                                    <span className="status-dot" aria-hidden="true" />
                                </button>
                            );
                        })}
                    </div>
                </aside>

                <section className="panel chat-window">
                    <div className="chat-window-head">
                        <div>
                            <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
                                {selectedPlayer?.user?.name || 'Conversation'}
                            </h2>
                            <p className="muted">
                                {selectedPlayer?.games?.map((game) => game.name).join(' · ') || 'Choose a player to chat'}
                            </p>
                        </div>
                        <span className="pill">Messages</span>
                    </div>

                    <div className="divider" />

                    <div className="message-list">
                        {messages.length === 0 && <div className="empty-state">No messages yet.</div>}
                        {messages.map((message) => (
                            <div key={message.id} className={`message ${message.sender_id === user?.id ? 'me' : ''}`}>
                                <div>{message.content}</div>
                                <small>
                                    {message.sender?.name} · {new Date(message.created_at).toLocaleString()}
                                </small>
                            </div>
                        ))}
                    </div>

                    <form className="chat-composer" onSubmit={send}>
                        <label className="field chat-field">
                            <span>Message</span>
                            <textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="Say hello..." />
                        </label>
                        <button className="btn chat-send-btn" type="submit">
                            Send message
                        </button>
                    </form>
                </section>
            </div>
        </div>
    );
}
