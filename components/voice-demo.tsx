'use client';
import {useEffect,useRef,useState} from 'react';
import {Mic,Square,Volume2,Check,CheckCircle2,Globe2,ChevronDown,RotateCcw,Monitor,Copy,LoaderCircle,Leaf} from 'lucide-react';
import {createSpeechBridge} from '../lib/browser-speech.mjs';
import {createListeningDemo} from '../lib/listening-demo.mjs';
import {demoLanguages,demoProperty} from '../lib/demo-script.mjs';
type Props={onStart:()=>void;onDraftChange:(draft:any)=>void;onComplete:()=>void;onPreview:()=>void};
export default function VoiceDemo({onStart,onDraftChange,onComplete,onPreview}:Props){
 const [language,setLanguage]=useState('en');
 const [phase,setPhase]=useState<'intro'|'interview'|'generating'|'done'>('intro');
 const [step,setStep]=useState(0);
 const [speechState,setSpeechState]=useState('idle');
 const [response,setResponse]=useState('');
 const [answerVisible,setAnswerVisible]=useState(false);
 const [generation,setGeneration]=useState(0);
 const bridge=useRef<any>(null);
 const listeningDemo=useRef<any>(null);
 const progressTimer=useRef<ReturnType<typeof setInterval>|null>(null);
 const locked=useRef(false);
 const draft=useRef<Record<string,any>>({});
 const config=demoLanguages[language as keyof typeof demoLanguages];
 const current=config.steps[step];
 useEffect(()=>{bridge.current=createSpeechBridge(window,{onState:setSpeechState});listeningDemo.current=createListeningDemo({setTimeout:window.setTimeout.bind(window),clearTimeout:window.clearTimeout.bind(window)},setSpeechState);return()=>{listeningDemo.current?.dispose();bridge.current?.dispose();if(progressTimer.current)clearInterval(progressTimer.current);};},[]);
 function speak(text:string){bridge.current?.speak(text,config.locale);}
 function begin(){onStart();listeningDemo.current?.cancel();bridge.current?.cancelSpeech();setPhase('interview');setStep(0);setResponse('');setAnswerVisible(false);locked.current=false;draft.current={};speak(config.hello);}
 function generate(){
  listeningDemo.current?.cancel();setPhase('generating');setGeneration(0);
  let value=0;progressTimer.current=setInterval(()=>{value+=4;setGeneration(Math.min(value,100));if(value>=100){if(progressTimer.current)clearInterval(progressTimer.current);progressTimer.current=null;setPhase('done');draft.current={...demoProperty};onDraftChange(draft.current);onComplete();}},140);
 }
 function submit(){
  if(locked.current||phase!=='interview')return;locked.current=true;listeningDemo.current?.cancel();bridge.current?.cancelSpeech();
  draft.current={...draft.current,...current.fields};onDraftChange({...draft.current});setResponse(current.reply);setAnswerVisible(true);speak(current.reply);
 }
 function next(){bridge.current?.cancelSpeech();if(step===config.steps.length-1){generate();return;}setStep(i=>i+1);setAnswerVisible(false);setResponse('');locked.current=false;}
 function listen(){if(locked.current||speechState==='waiting')return;bridge.current?.cancelSpeech();const duration=Math.max(5500,Math.min(11000,current.say.split(/\s+/).length/2.5*1000));listeningDemo.current?.start(duration,submit);}
 function reset(){onStart();if(progressTimer.current)clearInterval(progressTimer.current);listeningDemo.current?.cancel();bridge.current?.cancelSpeech();setPhase('intro');setStep(0);setResponse('');setAnswerVisible(false);locked.current=false;}
 return <div className="speech-demo" lang={config.locale}>
  <div className="speech-top"><span className="speech-browser-tag"><span className={speechState==='listening'?'live-dot':'quiet-dot'}/>{speechState==='listening'?'Listening to you':speechState==='waiting'?'Mali is thinking…':'MALI · GUIDED VOICE DEMO'}</span><label className="language-select"><Globe2 size={14}/><select aria-label="Conversation language" value={language} disabled={phase!=='intro'} onChange={e=>setLanguage(e.target.value)}><option value="en">English</option><option value="zh">繁體中文</option><option value="th">ไทย</option></select><ChevronDown size={12}/></label></div>
  {phase==='intro'?<div className="speech-welcome"><div className="voice-emblem"><span className="emblem-leaf a"/><span className="emblem-leaf b"/><span className="emblem-leaf c"/><Mic size={32}/></div><span className="speech-kicker">A REAL VOICE. A LITTLE REHEARSAL.</span><h3>Say hello to Mali.</h3><p>Four little conversations. One beautiful<br/>home online for your place.</p><div className="demo-route"><span>Tell your story</span><i/><span>Meet your story</span><i/><span>See your website</span></div><button className="button button-dark" onClick={begin}><Mic size={18}/> Start the voice demo</button><span className="speech-caption">Tell Mali about your place. She’ll guide the conversation.</span><div className="speech-disclosure"><HeadphoneNote/> A simple rehearsal with spoken replies.<br/>Listening is simulated. No audio is recorded.</div><span className="scripted-note">A scripted conversation and sample result, ready to present.</span></div>:phase==='interview'?<div className="speech-interview"><div className="interview-progress">{config.steps.map((s:any,i:number)=><span key={i} className={i<step?'completed':i===step?'current':''}>{i<step?<Check size={12}/>:i+1}</span>)}<small>STEP {step+1} / {config.steps.length}</small></div><div className="speech-question"><span className="mali-avatar"><Leaf size={16}/></span><div><span>MALI · YOUR STORY GUIDE</span><p>{step===0?config.hello:config.steps[step-1].reply}</p><button className="replay-speech" disabled={speechState==='listening'||speechState==='waiting'} onClick={()=>speak(step===0?config.hello:config.steps[step-1].reply)}><Volume2 size={13}/> Hear it again</button></div></div>{!answerVisible&&<div className={'say-card conversation-listen-card '+(speechState==='listening'?'is-listening':'')}><div className="say-card-actions"><button disabled={speechState==='waiting'} className={'button '+(speechState==='listening'?'button-listening':'button-dark')} onClick={speechState==='listening'?()=>listeningDemo.current?.finish():listen}>{speechState==='waiting'?<LoaderCircle size={16} className="thinking-spinner"/>:<Mic size={16}/>} {speechState==='listening'?'I’m done':speechState==='waiting'?'Mali is thinking…':'Tap to start talking'}</button></div>{speechState==='listening'&&<div className="demo-listening-state" role="status"><span className="demo-audio-bars" aria-hidden="true">{Array.from({length:15},(_,i)=><i key={i} style={{animationDelay:(i*.09)+'s'}}/>)}</span><span>Go ahead. I’m listening…</span></div>}{speechState==='waiting'&&<p className="demo-thinking-state" role="status">A little moment to take it all in…</p>}</div>}

   {answerVisible&&<div className="mali-response" aria-live="polite"><div><span className="mali-avatar"><Volume2 size={15}/></span><strong>Mali’s reply</strong>{speechState==='speaking'&&<span className="speaking-label">Speaking</span>}</div><p>{response}</p><div className="response-actions"><button onClick={()=>speak(response)}><Volume2 size={14}/> Replay reply</button><button className="button button-dark" onClick={next}>{step===config.steps.length-1?'Create my website':'Next little chapter'}</button></div></div>}
   <div className="interview-bottom"><button onClick={reset}><RotateCcw size={12}/> Start again</button><span>Guided listening demo · spoken replies</span></div>
  </div>:phase==='generating'?<div className="generation-panel" aria-live="polite"><div className="generation-flower">✳</div><p className="eyebrow">A LITTLE MAGIC IN THE MAKING</p><h3>Your story is finding a home.</h3><p>Bringing your conversation into a complete property story and website.</p><div className="generation-bar"><span style={{width:generation+'%'}}/></div><strong className="generation-number">{generation}%</strong><ul>{['Gathering your details and brand story','Arranging rooms, comforts, and enquiries','Preparing languages and mobile layouts','Finishing your website and story summary'].map((text,i)=><li key={text} className={generation>(i+1)*24?'complete':generation>i*25?'working':''}>{generation>(i+1)*24?<CheckCircle2 size={17}/>:<LoaderCircle size={17}/>} {text}</li>)}</ul><small>Demo generation · a complete, predesigned sample website</small></div>:<div className="demo-done"><span className="demo-done-icon"><CheckCircle2 size={34}/></span><p className="eyebrow">YOUR LITTLE HOME IS READY</p><h3>From a little hello,<br/><em>to a beautiful beginning.</em></h3><p>The Little Palm’s story, rooms, and<br/>complete website are ready to explore.</p><div className="done-stats"><span><strong>4</strong>little conversations</span><span><strong>3</strong>website languages</span><span><strong>1</strong>new beginning</span></div><button className="button button-dark" onClick={onPreview}><Monitor size={17}/> See your new website</button><a className="full-site-link" href="/stay" target="_blank" rel="noreferrer">Open the full website in a new tab</a><button className="restart-demo" onClick={reset}><RotateCcw size={13}/> Try the demo again</button><span className="scripted-note">Demo result · sample content and a predesigned website</span></div>}
 </div>;
}
function HeadphoneNote(){return <span aria-hidden="true">◌</span>}
