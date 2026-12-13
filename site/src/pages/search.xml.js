import {posts,escape} from '../blog';
export function GET(){
 return new Response('<search>'+posts.map(p=>'<entry><title>'+escape(p.title)+'</title><url>'+p.url+'</url><content>'+escape(p.text)+'</content></entry>').join('')+'</search>');
}
