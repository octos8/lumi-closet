"""Soda Satellite. Original 32-bar loop at 108 BPM, in D major."""
from pathlib import Path
import numpy as np, os, subprocess, soundfile as sf
from scipy.signal import butter,sosfilt
os.chdir(Path(__file__).resolve().parent)
R=44100; bpm=108; beat=60/bpm; length=32*4*beat; rng=np.random.default_rng(42)
master=np.zeros((round(R*length),2),dtype=np.float32)
def put(x,start,volume,pan=0,delay=0):
 t=round(start*R)%len(master)
 sound=x[:,None]*volume*np.sqrt(np.array([1-pan,1+pan]))*.707
 n=min(len(x),len(master)-t)
 master[t:t+n]+=sound[:n]
 if n<len(x):master[:len(x)-n]+=sound[n:]
 if delay>0:
  for i in (1,2,3):put(x,start+beat*.75*i,volume*delay**i,(-1)**i*.52)
def play(note,at,b,kind,vol=.085,pan=0,delay=0):
 d=b*beat; t=np.arange(int((d+.284)*R))/R; f=440*2**((note-69)/12)
 phase=2*np.pi*t*f
 env=(1-np.exp(-t/.006))*np.exp(-np.maximum(0,t-d)/.058)
 if kind=='rhodes':
  x=(np.sin(phase+.69*np.sin(phase*1.994)*np.exp(-t*8))+.34*np.sin(phase*1.003)+.116*np.sin(phase*2.004))*np.exp(-t*2.27)
 elif kind=='bass':
  x=(np.sin(phase+.42*np.sin(phase)*np.exp(-t*6))+.25*np.sin(phase*2)+.047*np.sin(phase*3))*np.exp(-t*2.3)
 elif kind=='bell':
  ph=phase+.015*np.sin(28*t)
  x=(np.sin(ph)+.38*np.sin(ph*.502)+.32*np.sin(ph*2.003)*np.exp(-t*4)+.095*np.sin(ph*4.131)*np.exp(-t*12))*np.exp(-t*3.1)
 elif kind=='soft':
  x=(np.sin(phase)+.73*np.sin(phase*1.004)+.28*np.sin(phase*.996))*(1-np.exp(-t/.116))*np.exp(-.84*t)
 else:x=(np.sin(phase)+.3*np.sin(phase*2.986))*np.exp(-t*13)
 put(x*env,at*beat,vol,pan,delay)
def drum(which,at,vol):
 t=np.arange(int(.38*R))/R
 noise=rng.standard_normal(len(t))
 if which=='kick':
  x=np.sin(2*np.pi*(52*t+2.48*(1-np.exp(-46*t))))*np.exp(-15*t)
 elif which=='snap':
  filt=sosfilt(butter(3,[1200,9700],btype='bandpass',fs=R,output='sos'),noise)
  x=filt*(np.exp(-43*t)+.51*np.exp(-58*abs(t-.017)))+.36*np.sin(t*2*np.pi*219)*np.exp(-56*t)
 else:x=sosfilt(butter(3,8700,btype='highpass',fs=R,output='sos'),noise)*np.exp(-t*(85 if which=='hat' else 22))
 put(x*(1-np.exp(-1200*t)),at*beat,vol,.25 if which=='hat' else 0)
harm=[(43,[54,57,59,62]),(45,[55,59,61,64]),(42,[52,57,61,64]),(47,[54,57,61,62]),(40,[55,59,62,66]),(45,[55,59,62,64]),(38,[54,57,61,64]),(50,[54,57,60,64])]
heads=[
[(0,74,1), (1.55,78,.4),(2.06,81,.35),(2.55,83,.8),(3.52,81,.42)],
[(.03,76,.72),(.84,73,.56),(1.55,71,.43),(2.08,73,1.4)],
[(.54,69,.46),(1.04,73,.42),(1.55,76,.44),(2.03,78,1.23),(3.51,76,.46)],
[(0,74,1.67),(2.55,71,.34),(3,73,.29),(3.56,74,.39)],
[(.03,76,.87),(1.51,79,.46),(2.05,83,.56),(3.01,81,.4),(3.54,79,.43)],
[(.05,76,.95),(1.54,74,.4),(2.06,73,.92),(3.54,69,.48)],
[(.03,74,1.51),(2.03,69,.35),(2.55,73,.35),(3.04,76,.53)],
[(.04,78,1.56),(2.51,76,.27),(3.02,74,.48)]]
for bar in range(32):
 a=bar*4;i=bar%8;bass,notes=harm[i]
 for k,n in enumerate(notes):
  for j,b,volume in [(0,1.23,.067),(1.556,.32,.039),(2.551,.88,.05),(3.62,.21,.03)]:
   if j>3 and bar%2:continue
   play(n,a+j+.018*k,b,'rhodes',volume,(-1)**k*.29,.17)
  if bar//8 in (1,2):play(n+12,a+.1,2.95,'soft',.012,(-1)**k*.62)
 for j,n,b in [(0,bass,1.18),(1.56,bass+7,.39),(2.05,bass+12,.41),(2.58,bass,.8),(3.57,harm[(i+1)%8][0]-1,.4)]:
  if j==3.57 and bar%2==0:continue
  play(n,a+j,b,'bass',.172)
 if bar//8==2:
  for j in range(8):play(notes[[0,1,2,3,2,1,0,2][j]]+12,a+j*.5+.04*(j%2),.32,'pluck',.061,(-1)**j*.38,.32)
 else:
  for t,n,d in heads[i]:
   if bar//8==1 and i%2==0:n-=12
   if bar>29 and t>1.6:continue
   play(n,a+t,d,'bell',.078,.062,.27)
 for j in [0,2.06,2.59] if bar%2==0 else [0,1.55,2.56]:
  drum('kick',a+j,.223 if j==0 else .152)
 for j in (1.018,3.018):drum('snap',a+j,.113)
 for j in range(8):
  drum('hat' if j<7 or bar%2 else 'open',a+j*.5+(j%2)*.043,.031 if j%2 else .013)
for d,p in [(0.061,.054),(.088,.036),(.164,.027),(.213,.021),(.292,.015)]:master+=np.roll(master[:,::-1],int(R*d),axis=0)*p
master=np.tanh(1.43*master)
sf.write('soda.wav',master*.88/np.max(abs(master)),R)
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','soda.wav','-codec:a','libmp3lame','-b:a','160k','-metadata','title=Soda Satellite','-metadata','artist=Lumi Closet','soda.mp3'],check=True)
print(master.shape,'rms',np.sqrt((master**2).mean()))
