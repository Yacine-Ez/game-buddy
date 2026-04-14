import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import SpotlightCard from '../components/SpotlightCard';

export default function ProfilePage() {
    const { user, refreshUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [games, setGames] = useState([]);
    const [selectedGames, setSelectedGames] = useState([]);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const defaultAvatar =
        'https://img.freepik.com/premium-vector/cyborg-pro-player-esport-gaming-mascot-logo-template_1189562-233.jpg';

    useEffect(() => {
        Promise.all([api.get('/profile'), api.get('/games')]).then(([profileResponse, gamesResponse]) => {
            setProfile(profileResponse.data.profile);
            setGames(gamesResponse.data.games);
            setSelectedGames(profileResponse.data.profile?.games?.map((game) => game.id) || []);
        });
    }, []);

    const updateField = (field) => (event) => {
        setProfile((current) => ({ ...(current || {}), [field]: event.target.value }));
    };

    const toggleGame = (gameId) => {
        setSelectedGames((current) =>
            current.includes(gameId) ? current.filter((id) => id !== gameId) : [...current, gameId]
        );
    };

    const save = async (event) => {
        event.preventDefault();
        setSaving(true);
        setNotice('');

        try {
            const avatarValue = (profile?.avatar_url || defaultAvatar).includes('gamebuddy-avatar.svg') ? defaultAvatar : (profile?.avatar_url || defaultAvatar);
            const { data } = await api.put('/profile', {
                bio: profile?.bio || '',
                avatar_url: avatarValue,
                location: profile?.location || '',
                level: profile?.level || 'Beginner',
                preferred_role: profile?.preferred_role || '',
                rating: profile?.rating || 1000,
                wins: profile?.wins || 0,
                losses: profile?.losses || 0,
                games: selectedGames,
            });

            setProfile(data.profile);
            localStorage.setItem('gamebuddy_avatar_url', data.profile?.avatar_url || avatarValue || defaultAvatar);
            window.dispatchEvent(new Event('gamebuddy:avatar-updated'));
            await refreshUser();
            setNotice('Profile updated successfully.');
        } finally {
            setSaving(false);
        }
    };

    const ratingStars = Math.max(1, Math.min(5, Math.round(((profile?.rating || 1000) - 800) / 200) || 1));
    const selectedGamesList = selectedGames
        .map((id) => games.find((game) => game.id === id))
        .filter(Boolean);
    const avatarSrc = profile?.avatar_url || defaultAvatar;

    return (
        <div className="section profile-page">
            <div className="section-hero">
                <div className="badge">Profile</div>
                <h1 className="page-title">{user?.name || 'Player profile'}</h1>
                <p className="section-subtitle">Update your gamer identity and select the games you play.</p>
            </div>

            <div className="profile-hero-grid">
                <SpotlightCard className="profile-spotlight-card" spotlightColor="rgba(0, 229, 255, 0.18)">
                    <div className="profile-spotlight-top">
                        <img className="profile-spotlight-avatar profile-spotlight-avatar-image" src={avatarSrc} alt={user?.name || 'Player avatar'} />
                        <button className="btn-secondary profile-edit-pill" type="button" onClick={() => setIsEditing(true)}>
                            Modifier le profil
                        </button>
                    </div>

                    <div className="profile-spotlight-copy">
                        <h2>{user?.name || 'Player'}</h2>
                        <p>{profile?.location || 'No location set'}</p>
                    </div>

                    <div className="rating-row" aria-label="Player rating">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <span key={index} className={index < ratingStars ? 'star star-active' : 'star'}>
                                ★
                            </span>
                        ))}
                        <strong>{profile?.rating ?? 0}</strong>
                    </div>

                    <div className="profile-spotlight-actions">
                        <span className="profile-action-card">
                            <strong>{profile?.wins ?? 0}</strong>
                            <small>Wins</small>
                        </span>
                        <span className="profile-action-card">
                            <strong>{profile?.losses ?? 0}</strong>
                            <small>Losses</small>
                        </span>
                        <span className="profile-action-card">
                            <strong>{profile?.level || 'Beginner'}</strong>
                            <small>Level</small>
                        </span>
                    </div>
                </SpotlightCard>

                <div className="profile-side-stack">
                    <div className="glass-card profile-friends-card">
                        <div className="preview-top">
                            <div>
                                <h2 className="section-title" style={{ fontSize: '1.35rem' }}>Overview</h2>
                                <p className="muted">Quick shortcuts like the mobile profile screen.</p>
                            </div>
                            <span className="pill">Live</span>
                        </div>

                        <div className="profile-menu-list">
                            <div className="profile-menu-item">
                                <div>
                                    <strong>Selected games</strong>
                                    <span>{selectedGamesList.length} chosen</span>
                                </div>
                                <span className="profile-menu-chevron">›</span>
                            </div>
                            <div className="profile-menu-item">
                                <div>
                                    <strong>Friends</strong>
                                    <span>Total: 0</span>
                                </div>
                                <span className="profile-menu-chevron">›</span>
                            </div>
                            <div className="profile-menu-item">
                                <div>
                                    <strong>Challenges</strong>
                                    <span>Victories: {profile?.wins ?? 0}</span>
                                </div>
                                <span className="profile-menu-chevron">›</span>
                            </div>
                            <div className="profile-menu-item">
                                <div>
                                    <strong>Achievements</strong>
                                    <span>Badges and milestones</span>
                                </div>
                                <span className="profile-menu-chevron">›</span>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card">
                        <h2 className="section-title" style={{ fontSize: '1.4rem' }}>Selected games</h2>
                        <div className="tag-list tag-list-spaced">
                            {selectedGames.length === 0 && <span className="muted">No games selected.</span>}
                            {selectedGamesList.map((game) => (
                                <span key={game.id} className="tag tag-game">
                                    <img className="tag-game-image" src={game.image_url} alt={game.name} />
                                    {game.name}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {isEditing && (
                <div className="profile-modal-backdrop" onClick={() => setIsEditing(false)} role="presentation">
                    <SpotlightCard
                        className="profile-modal-card"
                        spotlightColor="rgba(152, 108, 255, 0.2)"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="profile-modal-head">
                            <div>
                                <h2 className="section-title" style={{ fontSize: '1.35rem' }}>Edit profile</h2>
                                <p className="muted">Keep your gamer profile up to date.</p>
                            </div>
                            <div className="profile-modal-actions">
                                <span className="pill">Private</span>
                                <button className="btn-ghost profile-modal-close" type="button" onClick={() => setIsEditing(false)}>
                                    ×
                                </button>
                            </div>
                        </div>

                        <form className="form-grid form-grid-tight" onSubmit={save}>
                            <div className="avatar-pick-card">
                                <div className="avatar-pick-preview">
                                    <img src={avatarSrc} alt="Avatar preview" />
                                </div>
                                <div className="avatar-pick-copy">
                                    <strong>Local avatar</strong>
                                    <span>This image is loaded from your project folder.</span>
                                </div>
                                <button
                                    className="btn-secondary"
                                    type="button"
                                    onClick={() =>
                                        setProfile((current) => ({
                                            ...(current || {}),
                                            avatar_url: defaultAvatar,
                                        }))
                                    }
                                >
                                    Use local image
                                </button>
                            </div>

                            <div className="form-row">
                                <label className="field">
                                    <span>Bio</span>
                                    <textarea value={profile?.bio || ''} onChange={updateField('bio')} placeholder="Tell other players about your playstyle." />
                                </label>
                                <label className="field">
                                    <span>Avatar path</span>
                                    <input value={profile?.avatar_url || defaultAvatar} onChange={updateField('avatar_url')} placeholder={defaultAvatar} />
                                </label>
                            </div>

                            <div className="form-row">
                                <label className="field">
                                    <span>Location</span>
                                    <input value={profile?.location || ''} onChange={updateField('location')} placeholder="Casablanca" />
                                </label>
                                <label className="field">
                                    <span>Level</span>
                                    <select value={profile?.level || 'Beginner'} onChange={updateField('level')}>
                                        <option>Beginner</option>
                                        <option>Intermediate</option>
                                        <option>Advanced</option>
                                        <option>Pro</option>
                                    </select>
                                </label>
                            </div>

                            <div className="form-row">
                                <label className="field">
                                    <span>Preferred role</span>
                                    <input value={profile?.preferred_role || ''} onChange={updateField('preferred_role')} placeholder="Support / ADC / Coach..." />
                                </label>
                                <label className="field">
                                    <span>Rating</span>
                                    <input type="number" value={profile?.rating ?? 1000} onChange={updateField('rating')} />
                                </label>
                            </div>

                            <div className="form-row">
                                <label className="field">
                                    <span>Wins</span>
                                    <input type="number" value={profile?.wins ?? 0} onChange={updateField('wins')} />
                                </label>
                                <label className="field">
                                    <span>Losses</span>
                                    <input type="number" value={profile?.losses ?? 0} onChange={updateField('losses')} />
                                </label>
                            </div>

                            <div className="field">
                                <span>Games</span>
                                <div className="tag-list tag-list-spaced">
                                    {games.map((game) => (
                                        <button
                                            key={game.id}
                                            type="button"
                                            className={selectedGames.includes(game.id) ? 'btn' : 'btn-secondary'}
                                            onClick={() => toggleGame(game.id)}
                                        >
                                            {game.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {notice && <div className="notice-banner notice-banner-success">{notice}</div>}

                            <div className="profile-modal-footer">
                                <button className="btn-ghost" type="button" onClick={() => setIsEditing(false)}>
                                    Cancel
                                </button>
                                <button className="btn auth-submit" type="submit" disabled={saving}>
                                    {saving ? 'Saving...' : 'Save profile'}
                                </button>
                            </div>
                        </form>
                    </SpotlightCard>
                </div>
            )}
        </div>
    );
}
