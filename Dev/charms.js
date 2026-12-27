// Painted enamel tabs. All art is drawn against the same 32px grid.
const gloss=(d,w=1.58)=>'<path fill="none" stroke="#fffdf6" stroke-width="'+w+'" d="'+d+'"/>'
const patch=(d,fill,stroke='none',size=.95)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+size+'"/>'
const littleStar=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r/10+')">'+patch('M0 -10 3 -3 10 -2 5 3 6 10 0 6 -6 10 -5 3 -10 -2 -3 -3Z','#ffdd5a','#be662d',1.7)+gloss('M-5 -1 -1 -2 0 -5',1.7)+'</g>'
const detail=(d,c,w=1)=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" d="'+d+'"/>'
const mini={
 top:['#aa3558','#ffc4d3','#fa578d',
 'M11 4Q16 7 21 4L29.4 8.7 26.5 15 22.7 13.7 23.5 27Q16 29 8.5 27L9.3 13.7 5.5 15 2.6 8.7Z',
 patch('M10 4Q16 6 22 4Q16 17 10 4','#fff8db','#ae325a',1.16)+gloss('M8.1 8 5.5 9.5M5 12 6.6 11.2M25 11.5 27 12.6M10 24.5Q16 26 22 24.5')+littleStar(16,17,4.5)],
 bottom:['#704192','#e9ceff','#8e72e8',
 'M9 4.5H23L24 10 29.3 25Q28 27.4 24 26Q20 29 16 27Q12 29 8 26Q5 27.5 2.7 25L8 10Z',
 detail('M12 10 8.5 25M16 11V27M20 10 23.5 25','#8350b5',1.56)+patch('M8.8 5Q16 6 23.2 5L24 10Q16 11 8 10Z','#ffb3cc','#763876',1.3)+gloss('M5.8 22Q16 25 26.2 22M10 7.6H15')+littleStar(21,8,3.7)],
 shoes:['#a24a3c','#ffecab','#ff9952',
 'M3.1 24V9.6Q3.8 6.4 6 8Q10.2 11 14 7L22 14.4Q30 15.2 29 21V24.5Q17 27 3.1 24',
 patch('M3 19.7Q16 23 29 20V24Q20 27 3 24Z','#fffbec','#9a4b3e',1.31)+gloss('M14.3 13.5 17 11.4M17 16 19.6 14M22.6 17Q25 17 25.8 18')+littleStar(9,15.2,3.3)],
 hair:['#723449','#df8a5e','#8f4153',
 'M6 14C1 6 -3 29 7 25L10 21Q16 25 22 21L25 25C35 29 31 6 26 14Q26 3.2 16 3.2T6 14',
 patch('M9.5 14Q12 15.1 16 10Q18.3 13.9 22.5 14Q22.5 23 16 23T9.5 14','#ffe4be','#74374a',1.22)+gloss('M10.2 9Q11 6.3 14.5 6.7M4.1 16 3.6 19M27 16 28 18')+littleStar(24,10,4.4)],
 hat:['#b23e66','#ffc3df','#f45992',
 'M6 17C6 9 8 5.5 16 5.5S26 9 26 17C41 27 -9 27 6 17',
 patch('M6.4 14Q16 17.3 25.6 14L26 18Q16 22.4 6 18Z','#fff6d3','#ad4064',1.29)+gloss('M10 11Q10.4 8.8 14.4 8.5M5 20.4 9.4 21.7')+littleStar(22.5,17.1,4.5)],
 acc:['#534279','#bcfaff','#779bf2',
 'M14.5 16.36A6.2 6.2 0 1 1 2.1 16.36A6.2 6.2 0 1 1 14.5 16.36ZM29.9 16.36A6.2 6.2 0 1 1 17.5 16.36A6.2 6.2 0 1 1 29.9 16.36Z',
 detail('M14.6 15Q16 13.8 17.5 15M2.3 15 5 7M29.7 14 27 7','#624379',2.1)+gloss('M5.2 16 8.2 13M8.7 17.8 10.1 16.4M20.5 16 23.4 13M23.8 18 25 16.4')+littleStar(27.4,9.4,3.6)],
 treasure:['#c76333','#fff890','#fda633',
 'M16 2.5 20.8 11 30 12.5 23.4 19.5 24.8 29 16 24.6 7.2 29 8.6 19.5 2 12.5 11.2 11Z',
 patch('M5 14L12.4 13 16 6 19.6 13 27 14 21.4 19 22.8 25.5 16 22 9.2 25.5 10.6 19Z','#ffd858','#fc9132')+gloss('M7.6 15 13 14 16 8.8',2.1)+patch('M16 17C12 12.4 8.7 17 16 21.4 23.3 17 20 12.4 16 17','#fa527e','#d64368')]
}
export function enamel(name){
 if(!(name in mini))return ''
 const [outline,lit,shadow,body,decals]=mini[name],id='pin-'+name
 return '<svg aria-hidden="true" class="enamel" viewBox="0 0 32 32" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient x1=".2" y1="0" x2=".55" y2="1" id="'+id+'"><stop stop-color="'+lit+'"/><stop offset="1" stop-color="'+shadow+'"/></linearGradient></defs>'+patch(body,'none','#fff8ec',3.4)+patch(body,'url(#'+id+')',outline,1.82)+decals+'</svg>'
}

