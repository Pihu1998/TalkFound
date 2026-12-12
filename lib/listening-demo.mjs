// A presentation-only listening turn. No recording or speech recognition.
export function createListeningDemo(clock,onState){
 let phase='idle',listenTimer=null,replyTimer=null,reply=null,disposed=false;
 const state=(next)=>{phase=next;if(!disposed)onState(next);};
 function clear(){if(listenTimer!==null)clock.clearTimeout(listenTimer);if(replyTimer!==null)clock.clearTimeout(replyTimer);listenTimer=null;replyTimer=null;reply=null;}
 function cancel(){clear();state('idle');}
 function finish(){
  if(disposed||phase!=='listening')return;
  if(listenTimer!==null)clock.clearTimeout(listenTimer);listenTimer=null;state('waiting');
  replyTimer=clock.setTimeout(()=>{if(disposed||phase!=='waiting')return;const fn=reply;replyTimer=null;reply=null;state('idle');fn?.();},1000);
 }
 return {start(durationMs,onReply){if(disposed)return;cancel();reply=onReply;state('listening');listenTimer=clock.setTimeout(finish,Math.max(0,durationMs));},finish,cancel,dispose(){disposed=true;clear();phase='idle';}};
}
