export function RetryBelt() {
  return (
    <div className="home-belt" aria-hidden="true">
      <span className="home-belt-track" />
      <span className="home-belt-bin">
        <span className="home-belt-label">retry</span>
      </span>
      <span className="home-belt-done">done</span>
      <span className="home-job home-job-1" />
      <span className="home-job home-job-2" />
      <span className="home-job home-job-retry" />
      <span className="home-job home-job-3" />
    </div>
  );
}
