import { EVENT } from '../data/content.js';

/* Phones: a pass bar pinned to the bottom of the screen, always. */
export default function PassBar() {
  return (
    <div className="passbar">
      <span><b>MES 2027</b> · Pass details soon</span>
      <a className="btn btn-red" href={EVENT.passUrl} >Get pass ↗</a>
    </div>
  );
}
