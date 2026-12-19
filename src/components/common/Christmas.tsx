import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { Snowflake } from 'lucide-react';
import { db } from '../../services/firebase';
import './christmas.css';

const reference = () => doc(db, 'settings', 'christmas');

function useChristmas() {
  const [active, setActive] = useState<boolean>();
  const [failed, setFailed] = useState(false);
  useEffect(() => onSnapshot(reference(), { includeMetadataChanges: true }, snapshot => {
    if (!snapshot.metadata.hasPendingWrites) setActive(snapshot.data()?.active === true);
  }, () => setFailed(true)), []);
  return { active, failed };
}

export function ChristmasSwitch({ bg }: { bg: boolean }) {
  const { active, failed } = useChristmas();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  async function toggle() {
    setSaving(true);
    setError(false);
    try {
      await setDoc(reference(), { active: !active });
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <section className="flex items-center gap-4 flex-wrap p-6 bg-white rounded-3xl border border-slate-200">
      <Snowflake className="text-teal-600" aria-hidden />
      <div className="flex-1 min-w-44">
        <h3 className="font-bold text-slate-900" id="christmas-label">{bg ? 'Коледна украса' : 'Christmas decorations'}</h3>
        <p className="text-xs text-slate-500">{bg ? 'Сняг, светлини и подаръци за всички посетители. Промяната се запазва веднага.' : 'Snowfall, lights and gifts for all visitors. Changes save immediately.'}</p>
        {(error || failed) && <p role="alert" className="text-sm text-red-700">{bg ? 'Грешка при синхронизацията.' : 'Could not sync decorations.'}</p>}
      </div>
      <button type="button" role="switch" aria-checked={!!active} aria-labelledby="christmas-label"
        disabled={saving || failed || active === undefined} onClick={toggle}
        className="flex items-center gap-3 text-sm font-semibold text-slate-700 cursor-pointer disabled:opacity-50">
        {saving || active === undefined ? '…' : active ? (bg ? 'Активна' : 'Active') : (bg ? 'Изключена' : 'Inactive')}
        <span className={`w-12 rounded-full p-1 ${active ? 'bg-teal-600' : 'bg-slate-300'}`}>
          <span className={`block size-5 rounded-full bg-white shadow transition-transform ${active ? 'translate-x-5' : ''}`} />
        </span>
      </button>
    </section>
  );
}

export function Christmas() {
  const { active, failed } = useChristmas();
  if (!active || failed) return null;
  return (
    <div className="ep-christmas" aria-hidden="true">
      <svg width="100%" height="32">
        <defs>
          <pattern id="ep-lights" width="160" height="32" patternUnits="userSpaceOnUse">
            <path d="M0 0Q80 21 160 0" fill="none" stroke="#146252" strokeWidth="1.5" />
            {['#ef476f','#ffbf32','#10b981','#54b6ff'].map((color, i) => (
              <g key={color} transform={`translate(${20+i*40} ${i===0 || i===3 ? 5 : 10}) rotate(${i%2 ? 14 : -14})`}>
                <rect x="-2.5" width="5" height="5" rx="1" fill="#115e59" />
                <ellipse cx="0" cy="9" rx="4" ry="6" fill={color} style={{ color, filter:'drop-shadow(0 1px 3px currentColor)' }} />
                <ellipse cx="-1" cy="7" rx="1" ry="2" fill="white" opacity=".8" />
              </g>
            ))}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ep-lights)" />
      </svg>
      {Array.from({ length: 44 }, (_, i) => (
        <i key={i} style={{ left:`${(i*37)%101}%`, width: 3+i%6, animationDuration:`${10+i%9}s`, animationDelay:`-${i*1.73}s` }}>
          {i%5 === 0 && <Snowflake size={15} />}
        </i>
      ))}
      <svg className="ep-presents" viewBox="0 0 106 88">
        {['#be123c','#047857'].map((fill,i) => (
          <g key={fill} transform={i ? 'translate(50 42) scale(.8) rotate(6)' : 'translate(4 27) rotate(-6 30 55)'}>
            <rect width="56" height="52" rx="4" fill={fill}/>
            <rect y="9" width="56" height="7" fill="#000" opacity=".18"/>
            <rect x="-3" width="62" height="12" rx="3" fill={i ? '#10b981':'#f43f5e'}/>
            <path d="M28 0V52M28 0C-8 -4 17 -31 28 0C39 -31 64 -4 28 0" stroke="#ffce55" strokeWidth="7" fill="none"/>
          </g>
        ))}
      </svg>
    </div>
  );
}
