import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as gf
k=2;N=1254*k
def poly(p,b=1.6):
    m=Image.new('L',(N,N));ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in p],fill=255);return gf(np.asarray(m)/255.,b*k)
wide=lambda p:poly(p)
over=wide([(419,335),(421,520),(150,520),(150,335)])*wide([(262,300),(419,335),(421,520),(262,520)])
flap=wide([(262,280),(359,262),(359,316),(355,330),(345,340),(330,343),(290,345),(277,353),(262,335)])
lapL=wide([(347,228),(336,240),(309,273),(330,287),(368,305),(420,337),(392,290),(366,262)])
lapR=wide([(393,222),(427,278),(400,300),(384,284),(372,262),(380,245)])
colL=wide([(335,186),(318,205),(295,250),(322,259),(347,230),(339,212)])
colR=wide([(403,186),(420,205),(442,248),(412,247),(393,224),(398,208)])
strap=wide([(180,562),(256,566),(256,586),(180,584)])+wide([(480,566),(548,562),(548,584),(480,586)])
hem=wide([(240,487),(490,487),(490,489.5),(240,489.5)])
H=.0018*over;H=np.maximum(H,H+.0024*flap);H=np.where(lapR>.01,np.maximum(H,.0040*lapR),H);H=H*(1-lapL)+(.0065)*lapL;H=H*(1-np.maximum(colL,colR))+.0085*np.maximum(colL,colR);H+=.0018*strap-.0006*hem
np.save('height.npy',H.astype(np.float32)[::1,::1]);print(H.max())
