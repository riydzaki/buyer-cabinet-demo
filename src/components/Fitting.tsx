// Раструб слева. Местная ось x направлена вдоль трубы.
function Socket() {
  return (
    <g>
      <path d="M0-10H11Q17-10 17 0T11 10H0Z" fill="#b44b25" />
      <path d="M0-9H11Q15-9 16-2H0Z" fill="#f88547" />
      <path d="M0 5H16Q14 9 11 9H0Z" fill="#d56632" />
      <path d="M5-10C14-10 14 10 5 10" fill="none" stroke="#984125" strokeWidth="1.3" />
      <path d="M4-10C13-10 13 10 4 10" fill="none" stroke="#ffa463" strokeWidth="1.3" />
      <ellipse rx="6.8" ry="10.5" fill="#ff9851" stroke="#a7421d" strokeWidth=".8" />
      <ellipse rx="5.1" ry="8.5" fill="#733421" />
      <path d="M-3.8 5.2C-3 0-1-3 4-4.2C6 3.4 1 13-3.8 5.2" fill="#984221" />
    </g>
  );
}

function Pipe({ length, socket = true }: { length: number; socket?: boolean }) {
  return (
    <g>
      <path d={`M0-8H${length}a5 8 0 0 1 0 16H0a5 8 0 0 1 0-16`} fill="#a84320" />
      <path d={`M0-7.5H${length}q4 0 5 6H0Z`} fill="#ff9554" />
      <path d={`M0-1.6H${length+5}l-1 5H0Z`} fill="#eb7034" />
      <path d={`M1-5H${length+2}`} stroke="#ffc28a" strokeWidth="1.4" />
      <path d={`M0 4H${length+4}l-2 2H0Z`} fill="#ca5727" />
      {socket && <Socket />}
    </g>
  );
}

function Elbow({ square }: { square: boolean }) {
  return (
    <g transform={square ? 'translate(16 47) rotate(-33)' : 'translate(11 39) rotate(-25)'}>
      <g transform={square ? 'translate(19 0) rotate(-87)' : 'translate(20 0) rotate(-45)'}>
        <Pipe length={square ? 21 : 18} socket={false} />
      </g>
      <path d="M12-8Q18-8 16-15L27-12Q32 8 14 8H12Z" fill="#b34b21" />
      <path d="M13-7Q18-7 16-13L23-14Q28 1 12 1Z" fill="#f78746" />
      <Pipe length={14} />
    </g>
  );
}

function Tee({ reducing }: { reducing: boolean }) {
  return (
    <>
      <g transform="translate(12 48) rotate(-30)">
        <Pipe length={48} />
      </g>
      <g transform={`translate(39 10) rotate(106) scale(${reducing ? '1 .75' : '1'})`}>
        <Pipe length={23} />
      </g>
    </>
  );
}

function Part({ id }: { id: number }) {
  switch (id) {
    case 1: return <g transform="translate(10 46) rotate(-30) scale(1 .87)"><Pipe length={52} /></g>;
    case 2: return <g transform="translate(14 44) rotate(-30)"><Pipe length={42} /></g>;
    case 3: case 4: return <Elbow square={id === 4} />;
    case 5: case 10: return <Tee reducing={id === 10} />;
    case 6: return (
      <g transform="translate(18 40) rotate(-30) scale(1.13)">
        <Pipe length={27} />
        <g transform="translate(16 0)"><Socket /></g>
        <Socket />
      </g>
    );
    case 7: return (
      <g transform="translate(24 37) rotate(-30) scale(1.35)">
        <Pipe length={12} socket={false} />
        <ellipse rx="6" ry="10" fill="#ee7436" stroke="#a3411c" />
        <ellipse rx="4.3" ry="7.5" fill="#dc6026" stroke="#ffac6a" />
      </g>
    );
    case 8: return <g transform="translate(13 44) rotate(-30) scale(.93 1.3)"><Pipe length={48} /></g>;
    case 9: return (
      <>
        <g transform="translate(12 46) rotate(-30)"><Pipe length={48} /></g>
        <path d="M17 24 40 11 52 18V35L30 49 17 41Z" fill="#ac4421" />
        <path d="M30 31 52 18V35L30 49Z" fill="#e96b2b" />
        <path d="M15 20 40 6 54 14V21L30 35 15 27Z" fill="#263951" />
        <path d="M15 20 40 6 54 14 30 28Z" fill="#586b82" />
        <path d="M29 15 38 10 41 12 32 17Z" fill="#ff8247" />
      </>
    );
    default: return null;
  }
}

export function Fitting({ id }: { id: number }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
      <Part id={id} />
    </svg>
  );
}
