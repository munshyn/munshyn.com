/**
 * The Play button while the 3D town is closed: looks like a button, goes nowhere, and says
 * "Coming soon" on hover or keyboard focus (always shown on touch screens, which have no hover).
 * Server-rendered, no JavaScript. The bubble sits outside the button because `.btn` clips with
 * its notched clip-path.
 */
export function PlaySoon() {
  return (
    <span className="soon-wrap">
      <span className="btn btn-soon" role="link" aria-disabled="true" tabIndex={0} aria-describedby="play-soon-tip">
        Play as my cat
      </span>
      <span id="play-soon-tip" className="soon-tip" role="tooltip">
        Coming soon
      </span>
    </span>
  );
}
