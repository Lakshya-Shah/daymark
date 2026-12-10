import { useEffect, useState, type CSSProperties } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Drawer } from './WorkspaceUI';
import { soundManager } from '../../lib/soundUtils';
import { useToast } from '../../context/ToastContext';
import { Habit } from '../../types';
import { secondsUntil, formatFocusTime } from '../../lib/focusTime';

export function FocusTimer({ habits, open, onClose, onComplete }: { habits: Habit[]; open:boolean; onClose:()=>void; onComplete:()=>void }) {
  const [minutes, setMinutes] = useState(2);
  const [seconds, setSeconds] = useState(120);
  const [deadline, setDeadline] = useState<number>();
  const [habit, setHabit] = useState('');
  const { showToast } = useToast();
  const activeHabits = habits.filter((item) => item.status === 'active');
  const habitTitle = activeHabits.find((item) => item.id === habit)?.title;
  useEffect(() => {
    if (!deadline) return;
    const tick = () => {
      const left = secondsUntil(deadline, Date.now());
      setSeconds(left);
      if (!left) {
        setDeadline(undefined);
        soundManager.playTimerBell();
        showToast(habitTitle ? `Focus session finished · ${habitTitle}` : 'Focus session finished.');
        onComplete();
      }
    };
    tick();
    const interval = window.setInterval(tick,200);
    return () => window.clearInterval(interval);
  },[deadline,habitTitle,showToast,onComplete]);
  if (!open) return null;
  return <Drawer title="Focus timer" close={onClose}>
    <div className="dm-focus">
      <div className="dm-segments" aria-label="Session length">{[2,5,15,25].map((length) => <button disabled={Boolean(deadline)} key={length} aria-pressed={length===minutes}
        onClick={()=>{setMinutes(length);setSeconds(length*60);}}>{length} min</button>)}</div>
      <div className="dm-focus-clock" data-finished={seconds === 0} style={{'--progress': 100 * (1 - seconds/(minutes*60)) + '%'} as CSSProperties}>
        <span role="timer" aria-label={Math.floor(seconds/60)+' minutes '+seconds%60+' seconds'}>{formatFocusTime(seconds)}</span>
      </div>
      <div className="flex justify-center flex-wrap gap-2">
        <button className="dm-button primary" onClick={()=>{
          if (deadline) {setSeconds(secondsUntil(deadline, Date.now()));setDeadline(undefined);}
          else {const duration=seconds||minutes*60;setSeconds(duration);setDeadline(Date.now()+duration*1000);}
        }}>{deadline?<Pause size={16}/>:<Play size={16}/>} {deadline?'Pause':seconds>0&&seconds<minutes*60?'Resume':'Start focus'}</button>
        <button className="dm-button" onClick={()=>{setDeadline(undefined);setSeconds(minutes*60);}}><RotateCcw size={16}/> Reset</button>
      </div>
      {activeHabits.length>0 && <label className="block mt-5 dm-muted text-sm">Focus on a habit<select className="dm-field block mx-auto mt-2 max-w-full" disabled={Boolean(deadline)} value={habitTitle ? habit : ''} onChange={(event)=>setHabit(event.target.value)}>
        <option value="">No linked habit</option>{activeHabits.map((item)=><option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>}
      {!seconds && <p className="mt-4 text-sm dm-link" role="status">Session complete.</p>}
    </div>
  </Drawer>;
}
