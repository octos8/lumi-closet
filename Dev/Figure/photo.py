# Figure step 1: cloth of the two garments from the editorial photos, as a ratio to its own colour,
# and the outline of the slacks. Run: python photo.py
import numpy as np,json
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt,binary_erosion as ero,gaussian_filter as gf
A='../Artwork/Editorial/'
I=np.asarray(Image.open(A+'look6.png').convert('RGBA')).astype(float)[:,:627];a=I[:,:,3]>200;C=I[:,:,:3];yy,xx=np.mgrid[:1254,:627];hue=C[:,:,0]-C[:,:,2]
p=Image.new('L',(627,1254));d=ImageDraw.Draw(p)
d.polygon([(335,190),(402,188),(442,250),(492,238),(545,400),(545,620),(484,620),(466,513),(264,513),(246,620),(180,620),(180,400),(246,238),(295,250)],fill=255)
d.polygon([(336,196),(400,192),(380,245),(366,262),(345,228)],fill=0)
jac=a&(np.asarray(p)>0)&((hue>14)|(yy<480))&~((yy>214)&(yy<270)&((xx<294)|(xx>446))&(gf(C.mean(2),1)<158))
L=np.asarray(Image.open(A+'lower2.png').convert('RGBA')).astype(float);b=(L[:,:,3]>200)&(np.abs(L[:,:,0]-L[:,:,2])<18)
m=np.zeros_like(b);m[8:618,878:1160]=b[8:618,878:1160]
def ratio(C,m,e,box,med):
    m=ero(m,iterations=e);i=edt(~m,return_distances=False,return_indices=True);x0,y0,x1,y1=box
    return np.clip(C[i[0],i[1]]/med*127.5,0,255)[y0:y1,x0:x1].astype(np.uint8)
jm=np.median(C[380:480,290:520].reshape(-1,3),0);tm=np.median(L[200:560,900:1140,:3][m[200:560,900:1140]],0);print(jm,tm)
sheet=Image.new('RGB',(1024,1024),(128,128,128));JB=(176,184,550,624);TB=(878,8,1160,620)
sheet.paste(Image.fromarray(ratio(C,jac,3,JB,jm)).resize((560,658),3),(0,0));sheet.paste(Image.fromarray(ratio(L[:,:,:3],m,3,TB,tm)).resize((424,920),3),(580,0))
sheet.save(A+'figure.webp',quality=92,method=6);sheet.save('sheet.png')
row=[];k=1.158
for y in range(14,614,12):
    r=np.flatnonzero(m[y]);c=np.flatnonzero(m[y,990:1050]);g=np.flatnonzero(~m[y,1005:1035])
    row.append([495+(y-12)*k]+[363+(v-1021)*k for v in (r[0],r[-1],(1005+g[0]) if len(g) else 1020,(1005+g[-1]) if len(g) else 1020)])
json.dump(dict(rows=row,k=k,jacket=JB,slacks=TB,tone=['%02x%02x%02x'%tuple(int(v) for v in q) for q in (jm,tm)]),open('photo.json','w'));print(np.round(row[::6]))
