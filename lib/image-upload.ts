// Firestore stores compressed image data URLs, not Firebase Storage objects.
export const imageAccept='image/jpeg,image/png,image/webp';
export const imageDataLimit=350000;
export function validateImageData(data:string){
 return data.length<imageDataLimit && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(data);
}
export async function compressImage(file:File):Promise<string>{
 if(!imageAccept.split(',').includes(file.type)||file.size>20*1024*1024)throw new Error('Choose a JPG, PNG or WebP image under 20 MB.');
 let source:CanvasImageSource;let width:number,height:number;let dispose=()=>{};
 try{
  const bitmap=await createImageBitmap(file);source=bitmap;width=bitmap.width;height=bitmap.height;dispose=()=>bitmap.close();
 }catch{
  const url=URL.createObjectURL(file);
  try{const image=new Image();image.src=url;await image.decode();source=image;width=image.naturalWidth;height=image.naturalHeight;dispose=()=>URL.revokeObjectURL(url)}
  catch{URL.revokeObjectURL(url);throw new Error('This image could not be opened. Try saving it as JPG, PNG or WebP.')}
 }
 try{
  if(!width||!height)throw new Error('The image is empty or damaged.');
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Your browser could not prepare the image.');
  let scale=Math.min(1,1500/Math.max(width,height));
  for(let i=0;i<12;i++){
   canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
   ctx.drawImage(source,0,0,canvas.width,canvas.height);
   const webp=canvas.toDataURL('image/webp',Math.max(.45,.84-i*.045));
   const data=webp.startsWith('data:image/webp;')?webp:canvas.toDataURL('image/png');
   if(validateImageData(data))return data;
   scale*=.8;
  }
  throw new Error('Image could not be compressed. Try a smaller file.');
 }finally{dispose()}
}
