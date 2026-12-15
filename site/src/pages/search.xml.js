import {editions,escape} from '../blog';
export function GET({url}){
 const {posts}=editions[url.pathname.startsWith('/zh/')?'zh':'en'];
 return new Response('<search>'+posts.map(p=>'<entry><title>'+escape(p.title)+'</title><url>'+p.url+'</url><content>'+escape(p.text)+'</content></entry>').join('')+'</search>');
}
