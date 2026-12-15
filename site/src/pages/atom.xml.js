import {posts,title,escape} from '../blog';
export function GET({site}){
 const link = p => new URL(p.url,site).href;
 const updated = p => p.published;
 const author = p => p.author ? '<author><name>'+escape(p.author)+'</name></author>' : '';
 return new Response('<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom"><title>'+title+'</title><id>'+site+'</id><link href="'+site+'"/><link rel="self" href="'+site+'atom.xml"/><updated>'+updated(posts[0])+'</updated><author><name>Lm</name></author>'+posts.map(p=>'<entry><title>'+escape(p.title)+'</title><link href="'+link(p)+'"/><id>'+link(p)+'</id><updated>'+updated(p)+'</updated>'+author(p)+'<content type="text">'+escape(p.text)+'</content></entry>').join('')+'</feed>');
}
