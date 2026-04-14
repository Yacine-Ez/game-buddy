import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import SpotlightCard from '../components/SpotlightCard';

const emptyForm = {
    title: '',
    description: '',
    location: '',
    game_id: '',
    max_players: 16,
    starts_at: '',
    status: 'open',
};

export default function TournamentsPage() {
    const { user } = useAuth();
    const [tournaments, setTournaments] = useState([]);
    const [games, setGames] = useState([]);
    const [form, setForm] = useState(emptyForm);

    const load = async () => {
        const [tournamentsResponse, gamesResponse] = await Promise.all([api.get('/tournaments'), api.get('/games')]);
        setTournaments(tournamentsResponse.data.tournaments);
        setGames(gamesResponse.data.games);
        setForm((current) => ({ ...current, game_id: current.game_id || gamesResponse.data.games?.[0]?.id || '' }));
    };

    useEffect(() => {
        load();
    }, []);

    const update = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
    };

    const submit = async (event) => {
        event.preventDefault();
        await api.post('/tournaments', form);
        setForm(emptyForm);
        load();
    };

    const join = async (tournamentId) => {
        await api.post('/tournaments/join', { tournament_id: tournamentId });
        load();
    };

    return (
        <div className="section">
            <div className="section-hero">
                <div className="badge">Tournaments</div>
                <h1 className="page-title">Create or join events</h1>
                <p className="section-subtitle">Organizers can create a competition and players can join with one click.</p>
            </div>

            <div className="split tournaments-layout">
                <SpotlightCard className="tournament-form-card" spotlightColor="rgba(65, 211, 255, 0.18)">
                    <div className="tournament-form-top">
                        <div className="tournament-form-copy">
                            <div className="tournament-form-badge">Create tournament</div>
                            <h2 className="section-title tournament-form-title">Set up a clean bracket for your crew.</h2>
                            <p className="muted">Build a quick event with the same visual style as the profile cards.</p>
                        </div>
                        <span className="pill">{games.length} games</span>
                    </div>

                    <form className="form-grid form-grid-tight" onSubmit={submit}>
                        <div className="field">
                            <span>Title</span>
                            <input value={form.title} onChange={update('title')} placeholder="Summer Cup" />
                        </div>

                        <div className="field">
                            <span>Description</span>
                            <textarea value={form.description} onChange={update('description')} placeholder="Short competition description" />
                        </div>

                        <div className="form-row">
                            <div className="field">
                                <span>Game</span>
                                <select value={form.game_id} onChange={update('game_id')}>
                                    <option value="">Select game</option>
                                    {games.map((game) => (
                                        <option key={game.id} value={game.id}>
                                            {game.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="field">
                                <span>Max players</span>
                                <input type="number" value={form.max_players} onChange={update('max_players')} />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="field">
                                <span>Location</span>
                                <input value={form.location} onChange={update('location')} placeholder="Online / Casablanca" />
                            </div>
                            <div className="field">
                                <span>Starts at</span>
                                <input type="datetime-local" value={form.starts_at} onChange={update('starts_at')} />
                            </div>
                        </div>

                        <button className="btn tournament-submit-btn" type="submit">
                            Create tournament
                        </button>
                    </form>
                </SpotlightCard>

                <div className="stack">
                    {tournaments.map((tournament) => {
                        const joined = tournament.players?.some((player) => player.id === user?.id);
                        const full = tournament.players_count >= tournament.max_players;
                        const posterImage = tournament.game?.image_url;

                        return (
                            <article key={tournament.id} className="tournament-list-card glass-card">
                                <div className="tournament-list-visual">
                                    {posterImage && <img className="poster-image" src={posterImage} alt={tournament.game?.name || 'Game'} />}
                                    <div className="poster-badge">{tournament.game?.name || 'Game'}</div>
                                </div>

                                <div className="tournament-body">
                                    <div className="tournament-body-head">
                                        <h3>{tournament.title}</h3>
                                        <span className="pill">{tournament.status}</span>
                                    </div>

                                    <p className="muted">{tournament.description || 'No description.'}</p>

                                    <div className="meta-row meta-row-tight">
                                        <span>{tournament.location || 'Online'}</span>
                                        <span>{tournament.organizer?.name}</span>
                                        <span>{tournament.starts_at ? new Date(tournament.starts_at).toLocaleString() : 'Open schedule'}</span>
                                    </div>

                                    <div className="card-actions">
                                        <span className="players-amount">
                                            <strong>{tournament.players_count}</strong>
                                            <small>players</small>
                                        </span>
                                        <button
                                            className="btn"
                                            type="button"
                                            onClick={() => join(tournament.id)}
                                            disabled={joined || full}
                                        >
                                            {joined ? 'Joined' : full ? 'Full' : 'Join'}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
