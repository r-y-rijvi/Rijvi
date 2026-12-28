import { LfrModel3D } from './LfrModel3D';
import { SmartCityModel3D } from './SmartCityModel3D';

interface Lab3DSectionProps {
  activeModel: 'lfr' | 'city';
  onSelectModel: (tab: 'lfr' | 'city') => void;
}

export function Lab3DSection({ activeModel, onSelectModel }: Lab3DSectionProps) {
  return (
    <section id="lab" className="lab3d" aria-label="Interactive 3D Engineering Lab">
      <div className="lab3d__inner">
        <div className="lab3d__header reveal-up">
          <div>
            <div className="lab3d__kicker">Interactive WebGL · Drag · Orbit · Explode</div>
            <h2 className="lab3d__title">
              3D Hardware <span>Lab.</span>
            </h2>
          </div>

          <div className="lab3d__switcher" role="tablist" aria-label="Select 3D model">
            <button
              type="button"
              role="tab"
              aria-selected={activeModel === 'lfr'}
              className={`lab3d__tab ${activeModel === 'lfr' ? 'is-active' : ''}`}
              onClick={() => onSelectModel('lfr')}
            >
              01 · circuitসৈনিক LFR (3D)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeModel === 'city'}
              className={`lab3d__tab ${activeModel === 'city' ? 'is-active' : ''}`}
              onClick={() => onSelectModel('city')}
            >
              02 · Solar Smart City (3D)
            </button>
          </div>
        </div>

        {activeModel === 'lfr' ? <LfrModel3D /> : <SmartCityModel3D />}

        <div className="lab3d__note">
          <span>
            {activeModel === 'lfr'
              ? 'Faithfully modeled from the real circuitসৈনিক build — drag to inspect 360°, scroll to zoom, toggle Explode to separate decks.'
              : 'Procedural automated smart city — solar panel towers, rotating wind turbines, canal wave flow & autonomous electric shuttles.'}
          </span>
          <span>REAL-TIME THREE.JS · ACES FILMIC · 2× RETINA</span>
        </div>
      </div>
    </section>
  );
}
