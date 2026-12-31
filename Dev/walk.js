// Where a figure stands. x and y are parts of its height. Nobody slides or sways on the stage:
// a front-view photograph that moves looks like a paper doll. Faces, signs and the camera tell the feeling.
export function stand(figure,{x=0,y=0,s=1}={}){
 figure.style.transform=x||y||s!==1?'translate(calc(-50% + var(--fig)*'+x+'),calc(var(--fig)*'+y+')) scale('+s+')':''
}
