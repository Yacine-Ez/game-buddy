import { useEffect, useMemo, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const periodOptions = [
    { value: 'all', label: 'All time' },
    { value: 'week', label: 'This week' },
    { value: 'month', label: 'This month' },
];

const formatOptions = [
    { value: 'all', label: 'Any format' },
    { value: 'solo', label: 'Solo' },
    { value: 'duo', label: 'Duo' },
    { value: 'squad', label: 'Squad' },
];

const platformOptions = [
    { key: 'playstation', label: 'PS' },
    { key: 'xbox', label: 'XBOX' },
    { key: 'steam', label: 'PC' },
];

export default function HomePage() {
    const { user } = useAuth();
    const [tournaments, setTournaments] = useState([]);
    const [games, setGames] = useState([]);
    const [stats, setStats] = useState(null);
    const [filters, setFilters] = useState({
        search: '',
        game_id: '',
        period: 'week',
        region: 'global',
        format: 'all',
    });
    const [loading, setLoading] = useState(true);
    const [notice, setNotice] = useState('');

    const loadData = async () => {
        setLoading(true);
        try {
            const [tournamentsResponse, gamesResponse, statsResponse] = await Promise.all([
                api.get('/tournaments'),
                api.get('/games'),
                api.get('/stats'),
            ]);

            setTournaments(tournamentsResponse.data.tournaments);
            setGames(gamesResponse.data.games);
            setStats(statsResponse.data.stats);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredTournaments = useMemo(() => {
        return tournaments.filter((tournament) => {
            const matchesSearch =
                !filters.search ||
                tournament.title.toLowerCase().includes(filters.search.toLowerCase()) ||
                (tournament.description || '').toLowerCase().includes(filters.search.toLowerCase()) ||
                (tournament.organizer?.name || '').toLowerCase().includes(filters.search.toLowerCase());

            const matchesGame = !filters.game_id || String(tournament.game_id) === String(filters.game_id);
            return matchesSearch && matchesGame;
        });
    }, [filters.search, filters.game_id, tournaments]);

    const joinTournament = async (tournamentId) => {
        await api.post('/tournaments/join', { tournament_id: tournamentId });
        setNotice('Tournament joined successfully.');
        loadData();
    };

    const activeTournaments = filteredTournaments.filter((tournament) => tournament.status !== 'closed');
    const gameCards = games.map((game) => ({
        ...game,
        tournamentsCount: tournaments.filter((tournament) => String(tournament.game_id) === String(game.id)).length,
    }));

    return (
        <div className="dashboard-grid">
            <section className="dashboard-stage">
                <div className="hero-banner glass">
                    <div className="hero-trophy" aria-hidden="true">🏆</div>
                    <div className="hero-banner-copy">
                        <p className="badge badge-strong">Tournament hub</p>
                        <h1>
                            {filteredTournaments.length} tournaments waiting for you
                        </h1>
                        <p>
                            Discover events, join the right bracket, and connect with players who match your level.
                        </p>
                    </div>
                </div>

                <div className="section-head">
                    <div>
                        <h2>Featured tournaments</h2>
                        <p>Pick a card to jump into the competition immediately.</p>
                    </div>
                    <span className="pill">Live now</span>
                </div>

                {notice && <div className="notice-banner">{notice}</div>}

                <div className="section-head">
                    <div>
                        <h2>Games</h2>
                        <p>Select a cover to filter tournaments instantly.</p>
                    </div>
                    <span className="pill">{games.length} games</span>
                </div>

                <div className="games-showcase-grid">
                    {gameCards.map((game, index) => (
                        <button
                            key={game.id}
                            type="button"
                            className={`game-showcase-card game-showcase-${(index % 6) + 1} ${String(filters.game_id) === String(game.id) ? 'active' : ''}`}
                            onClick={() =>
                                setFilters((current) => ({
                                    ...current,
                                    game_id: String(current.game_id) === String(game.id) ? '' : game.id,
                                }))
                            }
                        >
                            <img className="game-showcase-image" src={game.image_url} alt={game.name} />
                            <div className="game-showcase-overlay">
                                <span className="game-showcase-title">{game.name}</span>
                                <span className="game-showcase-meta">{game.tournamentsCount} tournaments</span>
                            </div>
                        </button>
                    ))}
                </div>

                <div className="tournament-grid">
                    {loading && <div className="empty-state">Loading tournaments...</div>}
                    {!loading && activeTournaments.length === 0 && <div className="empty-state">No tournaments found.</div>}
                    {activeTournaments.map((tournament, index) => {
                        const joined = tournament.players?.some((player) => player.id === user?.id);
                        const full = tournament.players_count >= tournament.max_players;
                        const posterClass = `poster poster-${(index % 4) + 1}`;
                        const posterImage = tournament.game?.image_url;

                        return (
                            <article key={tournament.id} className="tournament-card glass-card">
                                <div className={posterClass}>
                                    {posterImage && <img className="poster-image" src={posterImage} alt={tournament.game?.name || 'Game'} />}
                                    <div className="poster-badge">{tournament.game?.name || 'Game'}</div>
                                    <div className="poster-title">{tournament.title}</div>
                                </div>

                                <div className="tournament-body">
                                    <div className="tournament-body-head">
                                        <h3>{tournament.title}</h3>
                                        <span className="pill pill-success">{joined ? 'Joined' : full ? 'Full' : 'Open'}</span>
                                    </div>
                                    <p className="muted">
                                        {tournament.description || 'No description available.'}
                                    </p>

                                    <div className="meta-row meta-row-tight">
                                        <span>{tournament.organizer?.name}</span>
                                        <span>{tournament.location || 'Global'}</span>
                                        <span>{tournament.starts_at ? new Date(tournament.starts_at).toLocaleDateString() : 'Any time'}</span>
                                    </div>

                                    <div className="card-actions">
                                        <span className="players-amount">
                                            <strong>{tournament.players_count}</strong>
                                            <small>players</small>
                                        </span>
                                        <button
                                            className="btn"
                                            type="button"
                                            onClick={() => joinTournament(tournament.id)}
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
            </section>

            <aside className="filters-rail">
                <div className="filters-panel glass-card">
                    <h3>Filter by</h3>

                    <label className="filter-field">
                        <span>Search</span>
                        <input
                            value={filters.search}
                            onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
                            placeholder="Title, organizer..."
                        />
                    </label>

                    <label className="filter-field">
                        <span>Period</span>
                        <select
                            value={filters.period}
                            onChange={(event) => setFilters((current) => ({ ...current, period: event.target.value }))}
                        >
                            {periodOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="filter-field">
                        <span>Region</span>
                        <select
                            value={filters.region}
                            onChange={(event) => setFilters((current) => ({ ...current, region: event.target.value }))}
                        >
                            <option value="global">Global</option>
                            <option value="eu">Europe</option>
                            <option value="mena">MENA</option>
                            <option value="na">North America</option>
                        </select>
                    </label>

                    <label className="filter-field">
                        <span>Format</span>
                        <select
                            value={filters.format}
                            onChange={(event) => setFilters((current) => ({ ...current, format: event.target.value }))}
                        >
                            {formatOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <div className="filters-panel glass-card">
                    <h3>Games</h3>
                    <div className="games-grid">
                        {games.map((game, index) => (
                            <button
                                key={game.id}
                                type="button"
                                className={`game-chip game-chip-${(index % 6) + 1} ${String(filters.game_id) === String(game.id) ? 'active' : ''}`}
                                onClick={() =>
                                    setFilters((current) => ({
                                        ...current,
                                        game_id: String(current.game_id) === String(game.id) ? '' : game.id,
                                    }))
                                }
                            >
                                <img className="game-chip-image" src={game.image_url} alt={game.name} />
                                <span>{game.name}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="filters-panel glass-card">
                    <h3>Platforms</h3>
                    <div className="platform-grid">
                        {platformOptions.map((platform) => (
                            <span key={platform.key} className="platform-chip">
                                {platform.label}
                            </span>
                        ))}
                    </div>
                </div>
            </aside>
        </div>
    );
}
