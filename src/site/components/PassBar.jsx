import MesxLogo from '../brand/MesxLogo.jsx';

/* Phones: a pass bar pinned to the bottom of the screen, always. */
export default function PassBar() {
  return (
    <div className="passbar">
      <span className="passbar-id"><MesxLogo className="passbar-logo" /><small>Pass details soon</small></span>
      <a className="btn btn-red" href="#/login">Get pass ↗</a>
    </div>
  );
}
