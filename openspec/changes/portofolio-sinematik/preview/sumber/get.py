import json,os,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as T
H={'User-Agent':'curl/8'}
def op(x): return u.urlopen(u.Request(x,headers=H),timeout=40).read()
out='../gpu/assets/ph'
jobs=[]
for a in ['stationery_supplies','round_spectacles','potted_plant_02','book_encyclopedia_set_01','desk_lamp_arm_01','vintage_stapler','tea_set_01','Camera_01']:
    f=json.loads(op(f'https://api.polyhaven.com/files/{a}'))['gltf']['1k']['gltf']
    jobs.append((f['url'],f'{out}/{a}/m.gltf'))
    for k,v in f['include'].items(): jobs.append((v['url'],f'{out}/{a}/{k}'))
for t,r in [('american_walnut_veneer','2k'),('rough_linen','2k'),('plastered_wall_04','2k')]:
    f=json.loads(op(f'https://api.polyhaven.com/files/{t}'))
    for m,n in [('Diffuse','diff'),('Rough','rough'),('nor_gl','nor')]: jobs.append((f[m][r]['jpg']['url'],f'{out}/{t}_{n}.jpg'))
for h in ['lythwood_room','artist_workshop']:
    try: jobs.append((json.loads(op(f'https://api.polyhaven.com/files/{h}'))['hdri']['1k']['hdr']['url'],f'{out}/{h}.hdr'))
    except Exception as e: print(h,e)
def d(j):
    os.makedirs(os.path.dirname(j[1]),exist_ok=True); open(j[1],'wb').write(op(j[0]))
list(T(12).map(d,jobs)); print(len(jobs))
