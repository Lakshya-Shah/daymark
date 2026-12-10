import { useState,type FormEvent } from 'react';
import { Habit, HabitCategory, HabitPreferredTime, HabitTrackingType } from '../../types';
import { useHabits } from '../../context/HabitContext';
import { useToast } from '../../context/ToastContext';
import { formatDateToLocal } from '../../lib/habitUtils';
import { Drawer } from '../common/WorkspaceUI';
import { HabitIcon } from '../common/HabitIcon';

type Props={isOpen:boolean;onClose:()=>void;habitToEdit?:Habit|null};
const categories:HabitCategory[]=['reading','health','focus','mindfulness','creativity','routine','relationships'];
const times:HabitPreferredTime[]=['morning','afternoon','evening','anytime'];
const icons=['sparkles','book','target','footprints','pen-tool','heart','coffee','sun','dumbbell','code'];
const colors=['#315C45','#9C644B','#74786F','#43677B','#77578A','#2E7D62','#A36938'];
const days=[[1,'Mon'],[2,'Tue'],[3,'Wed'],[4,'Thu'],[5,'Fri'],[6,'Sat'],[0,'Sun']] as const;

export function HabitModal({isOpen,habitToEdit,onClose}:Props) {
  return isOpen?<HabitForm key={habitToEdit?.id||'new'} habit={habitToEdit} onClose={onClose}/>:null;
}

function HabitForm({habit,onClose}:{habit?:Habit|null;onClose:()=>void}) {
  const {createHabit,updateHabit}=useHabits();
  const {showToast}=useToast();
  const [title,setTitle]=useState(habit?.title||'');
  const [category,setCategory]=useState<HabitCategory>(habit?.category||'reading');
  const [icon,setIcon]=useState(habit?.icon||'book');
  const [color,setColor]=useState(habit?.color||colors[0]);
  const [tracking,setTracking]=useState<HabitTrackingType>(habit?.trackingType||'binary');
  const [target,setTarget]=useState(String(habit?.targetValue||1));
  const [unit,setUnit]=useState(habit?.targetUnit||'');
  const [frequency,setFrequency]=useState(habit?.scheduleConfig.type||'daily');
  const [selectedDays,setDays]=useState(habit?.scheduleConfig.daysOfWeek||[1,2,3,4,5]);
  const [weekly,setWeekly]=useState(String(habit?.scheduleConfig.targetDaysPerWeek||3));
  const [time,setTime]=useState<HabitPreferredTime>(habit?.preferredTime||'morning');
  const [start,setStart]=useState(habit?.startDate||formatDateToLocal(new Date()));
  const [end,setEnd]=useState(habit?.endDate||'');
  const [remind,setRemind]=useState(Boolean(habit?.reminderEnabled));
  const [reminder,setReminder]=useState(habit?.reminderTime||'08:00');
  const [intention,setIntention]=useState(habit?.implementationIntention||'');
  const [description,setDescription]=useState(habit?.description||'');
  const [error,setError]=useState('');
  const submit=(event:FormEvent)=>{
    event.preventDefault();
    if(!title.trim()){setError('Enter a habit name.');return;}
    if(!start||(end&&end<start)){setError('The end date must be on or after the start date.');return;}
    if(frequency==='custom'&&!selectedDays.length){setError('Choose at least one weekday.');return;}
    if(frequency==='weekly'&&(!Number.isInteger(Number(weekly))||Number(weekly)<1||Number(weekly)>7)){setError('Choose a goal between 1 and 7 days.');return;}
    if(tracking!=='binary'&&(!Number.isFinite(Number(target))||Number(target)<=0)){setError('Enter a target above zero.');return;}
    const config={
      title:title.trim(),category,icon,color,trackingType:tracking,targetValue:tracking==='binary'?1:Number(target),targetUnit:tracking==='duration'?'minutes':tracking==='quantity'?unit.trim()||undefined:undefined,
      preferredTime:time,startDate:start,endDate:end||undefined,reminderEnabled:remind,reminderTime:reminder,implementationIntention:intention.trim()||undefined,description:description.trim()||undefined,
      scheduleConfig:{type:frequency,daysOfWeek:frequency==='daily'?[0,1,2,3,4,5,6]:frequency==='custom'?selectedDays:habit?.scheduleConfig.type==='weekly'?habit.scheduleConfig.daysOfWeek:[],targetDaysPerWeek:frequency==='weekly'?Number(weekly):undefined},
    };
    if(habit)updateHabit(habit.id,config);else createHabit(config);
    showToast(habit?'Habit updated.':'Habit added.');onClose();
  };
  return <Drawer title={habit?'Edit habit':'New habit'} close={onClose}>
    <form className="dm-form space-y-5 text-sm" onSubmit={submit}>
      <section>
        <label className="block">Habit name<input className="dm-field w-full mt-1" data-initial-focus value={title} onChange={(event)=>setTitle(event.target.value)} required maxLength={120} placeholder="e.g. Read after breakfast"/></label>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <label>Category<select className="dm-field w-full capitalize mt-1" value={category} onChange={(event)=>setCategory(event.target.value as HabitCategory)}>{categories.map((item)=><option key={item}>{item}</option>)}</select></label>
          <label>Time of day<select className="dm-field w-full capitalize mt-1" value={time} onChange={(event)=>setTime(event.target.value as HabitPreferredTime)}>{times.map((item)=><option key={item}>{item}</option>)}</select></label>
        </div>
        <details className="mt-3"><summary className="dm-muted cursor-pointer">Icon and colour</summary>
          <div className="flex flex-wrap gap-1 mt-2">{icons.map((item)=><button type="button" className="dm-icon" aria-label={item+' icon'} aria-pressed={icon===item} onClick={()=>setIcon(item)} key={item}><HabitIcon name={item}/></button>)}</div>
          <div className="flex flex-wrap gap-2 mt-2">{[...new Set([...colors,color])].map((item,index)=><button key={item} type="button" aria-label={'Colour '+(index+1)} aria-pressed={item===color} className="dm-swatch" style={{background:item}} onClick={()=>setColor(item)}/>)}</div>
        </details>
      </section>
      <section>
        <h3>Schedule</h3>
        <label className="block mt-3">Frequency<select className="dm-field w-full mt-1" value={frequency} onChange={(event)=>setFrequency(event.target.value as typeof frequency)}><option value="daily">Every day</option><option value="custom">Specific weekdays</option><option value="weekly">Weekly goal</option></select></label>
        {frequency==='custom'&&<div className="dm-segments mt-3" aria-label="Scheduled weekdays">{days.map(([day,label])=><button type="button" key={day} aria-pressed={selectedDays.includes(day)} onClick={()=>setDays((current)=>current.includes(day)?current.filter((item)=>item!==day):[...current,day])}>{label}</button>)}</div>}
        {frequency==='weekly'&&<label className="block mt-3">Check-ins per week<input className="dm-field w-full mt-1" type="number" min={1} max={7} required value={weekly} onChange={(event)=>setWeekly(event.target.value)}/></label>}
        <div className="grid grid-cols-2 gap-3 mt-3">
          <label className="min-w-0">Start date<input className="dm-field w-full min-w-0 mt-1" type="date" required value={start} onChange={(event)=>setStart(event.target.value)}/></label>
          <label className="min-w-0">End date <span className="dm-muted">(optional)</span><input className="dm-field w-full min-w-0 mt-1" type="date" min={start} value={end} onChange={(event)=>setEnd(event.target.value)}/></label>
        </div>
      </section>
      <section>
        <h3>Check-in</h3>
        <label className="block mt-3">Tracking method<select className="dm-field w-full mt-1" value={tracking} onChange={(event)=>setTracking(event.target.value as HabitTrackingType)}><option value="binary">Yes or no</option><option value="quantity">Quantity</option><option value="duration">Duration</option></select></label>
        {tracking!=='binary'&&<div className="grid grid-cols-2 gap-3 mt-3"><label>Target {tracking==='duration'&&'(minutes)'}<input className="dm-field w-full mt-1" type="number" min={1} step="any" required value={target} onChange={(event)=>setTarget(event.target.value)}/></label>
          {tracking==='quantity'&&<label>Unit<input className="dm-field w-full mt-1" placeholder="e.g. pages" maxLength={24} value={unit} onChange={(event)=>setUnit(event.target.value)}/></label>}</div>}
        <label className="flex gap-2 items-center mt-4"><input className="accent-forest dark:accent-forest-dark" type="checkbox" checked={remind} onChange={(event)=>setRemind(event.target.checked)}/> Remind me</label>
        {remind&&<input type="time" className="dm-field mt-2" aria-label="Habit reminder time" required value={reminder} onChange={(event)=>setReminder(event.target.value)}/>}
      </section>
      <section>
        <h3>Make it easier to start</h3>
        <label className="block mt-3">After I…<input className="dm-field w-full mt-1" placeholder="After I make tea, I’ll read a page." value={intention} onChange={(event)=>setIntention(event.target.value)}/></label>
        <label className="block mt-3">Notes<textarea className="dm-field p-2 w-full mt-1" rows={2} value={description} onChange={(event)=>setDescription(event.target.value)} placeholder="Anything you want to remember." /></label>
      </section>
      {error&&<p className="dm-error" role="alert">{error}</p>}
      <div className="dm-actions-sticky flex gap-2 justify-end"><button type="button" className="dm-button" onClick={onClose}>Cancel</button><button className="dm-button primary">{habit?'Save changes':'Create habit'}</button></div>
    </form>
  </Drawer>;
}
