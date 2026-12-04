import {rate,splitCaptions} from '../dist/cinema.mjs';
export async function narrate(text,key){
  if(!key)throw Error('Introduce una clave de OpenAI para sintetizar la voz.');
  if(typeof text!=='string'||!text.trim()||text.length>2400)throw Error('La narración de voz admite de 1 a 2400 caracteres por toma.');
  const lines=splitCaptions(text,1);
  const chunks=[],captions=[];
  let samples=0;
  for(const line of lines){
    const res=await fetch('https://api.openai.com/v1/audio/speech',{
      method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      signal:AbortSignal.timeout(60000),
      body:JSON.stringify({model:'gpt-4o-mini-tts',voice:'coral',input:line.text,response_format:'pcm',instructions:'Lee con naturalidad y respeta el idioma del texto.'})
    });
    if(!res.ok)throw Error('El proveedor de voz devolvió HTTP '+res.status+'.');
    const data=Buffer.from(await res.arrayBuffer());
    if(!data.length||data.length%2)throw Error('El proveedor devolvió audio incompleto.');
    const start=samples/rate;samples+=data.length/2;
    if(samples/rate>60)throw Error('La voz supera 60 segundos. Divide la narración en dos tomas.');
    chunks.push(data);captions.push({text:line.text,start,stop:samples/rate});
  }
  return {voice:Buffer.concat(chunks).toString('base64'),duration:Math.max(.5,samples/rate),captions};
}
