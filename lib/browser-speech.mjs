// Browser text-to-speech only. The demo never requests microphone access.
export function createSpeechBridge(host,callbacks={}){
 let disposed=false,utterance=null;
 const state=(value)=>{if(!disposed)callbacks.onState?.(value);};
 function cancelSpeech(){if(utterance){utterance.onend=null;utterance.onerror=null;utterance=null;}host.speechSynthesis?.cancel();state('idle');}
 function speak(text,language,onDone){
  if(disposed)return;cancelSpeech();
  if(!host.speechSynthesis||!host.SpeechSynthesisUtterance){onDone?.();return;}
  const spoken=new host.SpeechSynthesisUtterance(text);utterance=spoken;spoken.lang=language;spoken.rate=.96;
  const voices=host.speechSynthesis.getVoices();const voice=voices.find(v=>v.lang===language)||voices.find(v=>v.lang?.startsWith(language.split('-')[0]));if(voice)spoken.voice=voice;
  const done=()=>{if(disposed||utterance!==spoken)return;utterance=null;state('idle');onDone?.();};spoken.onend=done;spoken.onerror=done;
  state('speaking');host.speechSynthesis.speak(spoken);
 }
 return {speak,cancelSpeech,dispose(){disposed=true;cancelSpeech();}};
}
