"""Illustrative studio images from the same cuboids as the editable 3D."""
import json,subprocess,math
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parent.parent
models=json.loads(subprocess.check_output(['node',str(root/'tools/fixtures.cjs')]))
def norm(v):return v/np.linalg.norm(v)
def lin(hex):
 return np.array([int(hex[i:i+2],16)/255 for i in (1,3,5)],dtype='f')**2.2
def studio(model,width,height,suffix='',closed=True):
 scene=model['data']['boxes'];dims=model['data']['size']
 is_shelf=model['id']=='linha'; zoff=.35 if is_shelf else 0
 maximum=max(dims)/1000
 cam=norm(np.array([2.55,-5.8,2.9],dtype='f'))
 fwd=-cam;right=norm(np.cross(fwd,[0,0,1])).astype('f');up=np.cross(right,fwd)
 center=np.array([dims[0]/2000, dims[2]/3000, dims[1]/2000+zoff-(.05 if is_shelf else .018)],dtype='f')
 view=maximum*(1.22 if is_shelf else 1.21); aspect=width/height; view=max(view, dims[0]/1000/aspect*1.35)
 if suffix: view*=1.16
 x=(np.arange(width,dtype='f')+.5-width/2)/height*view
 y=-(np.arange(height,dtype='f')+.5-height/2)/height*view
 origin=center+cam*4+y[:,None,None]*up+x[None,:,None]*right
 sizes=[];colors=[];types=[]
 for b in scene:
  if not closed and b['kind']!='body':continue
  lo=np.array([b['x'],b['y'],b['z']],dtype='f')/1000+[0,0,zoff];hi=lo+np.array([b['a'],b['b'],b['c']],dtype='f')/1000
  sizes.append((lo,hi))
  k=b['color'];colors.append(lin('#38312a' if k=='__hardware' else model['colors'][k][1]));types.append(k)
 W,H=width,height
 floor_z=-.004
 wall_y=(dims[2]/1000+.008) if is_shelf else maximum*.80+.28
 floor=(floor_z-origin[:,:,2])/fwd[2];wall=(wall_y-origin[:,:,1])/fwd[1]
 dist=np.minimum(floor,wall); winner=np.where(floor<wall,-1,-2)
 normal=np.zeros((H,W,3),dtype='f');normal[:,:,2]=winner==-1;normal[:,:,1]=-(winner==-2).astype('f')
 for n,(lo,hi) in enumerate(sizes):
  sa=(lo-origin)/fwd;sb=(hi-origin)/fwd
  near=np.minimum(sa,sb);far=np.maximum(sa,sb)
  t=near.max(2); mask=(t<dist)&(far.min(2)>=t)&(t>0)
  if not mask.any():continue
  dist[mask]=t[mask];winner[mask]=n
  hit_axis=near[mask].argmax(1); normals=np.zeros((len(hit_axis),3),dtype='f')
  normals[np.arange(len(hit_axis)),hit_axis]=-np.sign(fwd[hit_axis]);normal[mask]=normals
 world=origin+dist[:,:,None]*fwd
 result=np.zeros_like(world)
 palette={'orla':('#b7a286','#c4b6a0'),'vao':('#ac9d8b','#bdad9d'),'linha':('#bdad93','#cec0a8'),'duna':('#a79e94','#beb3a9')}
 floor_color,wall_color=map(lin,palette[model['id']])
 for index,color in [(-1,floor_color),(-2,wall_color),*enumerate(colors)]:
  m=winner==index
  if not m.any():continue
  vx,vy,vz=world[m].T
  if index>=0 and types[index] in ('freijo','nogueira'):
   side=np.abs(normal[m][:,0])>.5;u=np.where(side,vy,vx);v=np.where(side,vz,np.where(normal[m][:,2]>.5,vy,vz))
   phase=v*175+2.4*np.sin(u*8+v*20)+np.sin(u*29)*1.7+np.sin(u*63+v*52)*.32
   factor=1+.105*np.sin(phase)+.038*np.sin(v*930+np.sin(u*13)*3.3)+.056*np.sin(v*48+np.sin(u*6)*1.5)
  else:factor=1+.015*np.sin(vx*123+vy*77+vz*143)*np.sin(vx*173-vy*164+vz*123)
  result[m]=color[None,:]*factor[:,None]
 lighting=.44+.12*np.maximum(normal[:,:,2],0)+.03*np.maximum(-normal[:,:,1],0)
 point=world+normal*.002
 diffuse=np.zeros((H,W),dtype='f')
 lights=[[-.65,-1.05,2.4],[-.4,-.75,2.5],[-.85,-1.24,2.2],[-.45,-1.35,2.3],[-.7,-.86,2.6]]
 for sub in lights:
  light=np.asarray(sub,dtype='f')*maximum+center*np.array([1,0,.25])
  direction=light-point
  inv=1/np.where(np.abs(direction)<1e-8,1e-8,direction)
  shade=np.zeros((H,W),dtype=bool)
  for lo,hi in sizes:
   sa=(lo-point)*inv;sb=(hi-point)*inv;t0=np.minimum(sa,sb).max(2);t1=np.maximum(sa,sb).min(2)
   shade|=(t1>np.maximum(0,t0))&(t0<1)
  dd=np.linalg.norm(direction,axis=2)
  nd=np.maximum(0,(direction*normal).sum(2)/dd)
  diffuse+=nd*np.where(shade,.08,1)*.69/len(lights)
 # Dim the corner; keep soft daylight in the middle of the studio.
 vign=1-.15*((x[None,:]/view)**2+(y[:,None]/view)**2)
 ambient=(lighting+diffuse)*vign
 result*=ambient[:,:,None]*np.array([1.055,1.018,.963])
 grain=np.random.default_rng(13).normal(0,.002,(H,W,1))
 rgb=np.clip((np.maximum(result,0)**(1/2.2)+grain)*255,0,255).astype('uint8')
 Image.fromarray(rgb).save(root/'dist/media'/f"{model['id']}{suffix}.webp",quality=91,method=6)
for m in models:
 studio(m,690,510)
studio(models[0],1170,1040,'-hero')
