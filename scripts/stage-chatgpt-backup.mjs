// Exact audited release inputs; unreviewed bytes leave the public handoff.
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const source = 'https://raw.githubusercontent.com/marcusdhaynes/ChatGPTBackup/77e356fc4fa2d702f861541bc7d225585b5d8853/';
const pins = [["index.html","d2d9c09ff29681065965328ae8cb8177867b9c766071538c2c3b476022bd92bc"],["styles.css","b79221ffe6f2f1471a314fbc5facc8bcc225f8489b7d6659ceb58f6d66e57114"],["app.js","8cfb521e5f3d1ba28ce87de5af6104806b2a340e282ea5fc5084485a8c52a96b"],["parser.worker.js","44aa5a3508b8e991200135c202adb8973916febaa81df145a6843f1c288b0e1a"],["zip.js","1d1f0c3778955237bba36a0844ef212903ea970e8cf2ae75e0f91f74ba71eb18"],["icon.svg","f531af5d8fc7662fdd6b393919d05935e15492b4b24d420b532beb52ce0d1a76"],["LICENSE","2c01204234f5276e0435fa966c411d492103f7dc5c03c9491b67f3c7777ad9fe"]];
const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; media-src blob:; font-src 'self'; worker-src blob:; connect-src 'none'; manifest-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
const allowlistedRenderer = "function appendSafeArchiveMarkdown(container, value) {\n  // A template is inert: parse the formatter output here, then rebuild only\n  // supported Markdown elements with fresh nodes and no copied attributes.\n  const template=document.createElement('template');\n  template.innerHTML=markdown(value);\n  const tags=new Set(['A','STRONG','EM','DEL','CODE','PRE','H1','H2','H3','P','BR','HR','BLOCKQUOTE','UL','OL','LI','TABLE','THEAD','TBODY','TR','TH','TD']);\n  function append(parent, node) {\n    if (node.nodeType===Node.TEXT_NODE) { parent.append(document.createTextNode(node.data)); return; }\n    if (node.nodeType!==Node.ELEMENT_NODE) return;\n    if (node.namespaceURI!=='http://www.w3.org/1999/xhtml' || !tags.has(node.tagName)) {\n      parent.append(document.createTextNode(node.textContent)); return;\n    }\n    const child=document.createElement(node.tagName.toLowerCase());\n    if (node.tagName==='A') {\n      let url;\n      try { url=new URL(node.getAttribute('href')); } catch {}\n      if (!url || url.protocol!=='https:' || url.username || url.password) {\n        parent.append(document.createTextNode(node.textContent)); return;\n      }\n      child.href=url.href; child.rel='noopener noreferrer'; child.target='_blank';\n    }\n    for (const nested of node.childNodes) append(child,nested);\n    parent.append(child);\n  }\n  for (const child of template.content.childNodes) append(container, child);\n}\n";
const matchWorker = /^(?:if\('serviceWorker'in navigator[^\n]+)$/m;
export async function qualifiedChatGPTBackup(fetcher = fetch) {
  return new Map(await Promise.all(pins.map(async ([file,pin]) => {
    const response = await fetcher(source + file,{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12_000)});
    if (!response.ok || !response.body) throw Error('missing pinned source: '+file);
    let size=0; const parts=[];
    for await (const part of response.body) {
      size+=part.byteLength; if (size>100_000) throw Error('asset size guard');
      parts.push(Buffer.from(part));
    }
    const bytes=Buffer.concat(parts);
    if (createHash('sha256').update(bytes).digest('hex')!==pin) throw Error('unreviewed source: '+file);
    return [file,bytes.toString('utf8')];
  })));
}
export async function stageChatGPTBackup(destination) {
  let files;
  try {
    files = await qualifiedChatGPTBackup();
    const js=files.get('app.js'),html=files.get('index.html');
    if (!matchWorker.test(js) || (js.match(/'appearance'/g)||[]).length!==2 ||
        !html.includes('<head>') || !html.includes('<link rel="manifest" href="./manifest.webmanifest" />'))
      throw Error('source adaptation did not apply');
    const worker = files.get('parser.worker.js');
    const constructor = "new Worker('./parser.worker.js')";
    if (!js.includes(constructor) || /\b(fetch|XMLHttpRequest|WebSocket|importScripts)\s*\(/.test(worker))
      throw Error('reviewed local ZIP worker entry point missing');
    const localWorker = "new Worker(URL.createObjectURL(new Blob([" + JSON.stringify(worker) + "],{type:'text/javascript'})))";

    const rendering = 'content.innerHTML=markdown(p.text)';
    const openUnknown = "window.open(url,'_blank','noopener');status.textContent='Opened in a new tab';live=false";
    const reopenImage = "image.onclick=()=>window.open(url,'_blank','noopener');";
    const previewImage = "blob.type.startsWith('image/')";
    const autoOpen = "if(type==='image')link.click();";
    if ((js.split(rendering).length - 1)!==2 || !js.includes(openUnknown) ||
        !js.includes(reopenImage) || !js.includes(previewImage) || !js.includes(autoOpen)) throw Error('archive renderer entry points changed');
    const localDownload = "const a=document.createElement('a');a.download=label.replace(/[\\\\/]/g,'_');a.href=URL.createObjectURL(blob.slice(0,blob.size,'application/octet-stream'));a.rel='noopener noreferrer';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);status.textContent='Downloaded local attachment';live=false";
    files.set('app.js',js.replace(constructor,()=>localWorker)
      .replaceAll("'appearance'","'somniel:chatgptbackup:appearance:v1'")
      .replace(matchWorker,'')
      .replace('function makeAttachment(',()=>allowlistedRenderer+'function makeAttachment(')
      .replaceAll(rendering,'appendSafeArchiveMarkdown(content,p.text)')
      .replace(reopenImage,'')
      .replace(autoOpen,'')
      .replace(previewImage,"['image/png','image/jpeg','image/gif','image/webp'].includes(blob.type)")
      .replace(openUnknown,()=>localDownload));
    files.delete('parser.worker.js');
    // No PWA installation, service worker or persisted archive on this domain.
    // Keep a worker for CPU-only ZIP parsing; it cannot reach the network.
    files.set('index.html',html.replace('<head>','<head>\n  <meta http-equiv="Content-Security-Policy" content="'+policy+'">\n  <meta name="referrer" content="no-referrer">')
      .replace('<link rel="manifest" href="./manifest.webmanifest" />',''));
  } catch(error) {
    console.warn('ChatGPT Backup remains a handoff: '+error.message);
    return false;
  }
  await mkdir(destination,{recursive:true});
  await writeFile(join(destination,'.htaccess'),'<IfModule mod_headers.c>\n  Header always set Content-Security-Policy "'+policy+'; frame-ancestors \'none\'"\n  Header always set Referrer-Policy "no-referrer"\n</IfModule>\n');
  // The compiled blob-only parser inherits the document's no-connect policy.
  for (const [file,content] of files) if(file!=='index.html') await writeFile(join(destination,file),content);
  await writeFile(join(destination,'index.html'),files.get('index.html'));
  return true;
}
