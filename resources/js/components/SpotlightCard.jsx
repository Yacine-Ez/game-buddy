export default function SpotlightCard({ className = '', spotlightColor = 'rgba(0, 229, 255, 0.18)', children, ...props }) {
    return (
        <div
            className={`spotlight-card ${className}`.trim()}
            style={{
                '--spotlight-color': spotlightColor,
            }}
            {...props}
        >
            <div className="spotlight-card-glow" aria-hidden="true" />
            <div className="spotlight-card-inner">{children}</div>
        </div>
    );
}
