#!/usr/bin/env python3
"""Build: python3 src/build.py <out_dir>  -> index.html, moi/index.html"""
import os,sys,urllib.parse as up
H=os.path.dirname(os.path.abspath(__file__));OUT=sys.argv[1]
BASE='https://qakit-vn.github.io/cuoi/thunga-ductuyen/'
q=up.quote
cal=('https://calendar.google.com/calendar/render?action=TEMPLATE&text='+q('Lễ Thành Hôn Đức Tuyên & Thu Nga')+'&dates=20261226T033000Z/20261226T070000Z&location='+q('Quán Đá, thôn Trai Bơ, xã Nam Trực, tỉnh Ninh Bình')+'&details='+q('10:30 đón khách · 11:00 lễ thành hôn · 11:30 khai tiệc\n'+BASE,safe=''))
s=open(os.path.join(H,'template.html'),encoding='utf-8').read()
s=s.replace('{{XI}}',open(os.path.join(H,'xi.path')).read().strip()).replace('{{BASE}}',BASE).replace('{{CAL}}',cal.replace('&','&amp;'))
assert '{{' not in s
open(os.path.join(OUT,'index.html'),'w',encoding='utf-8',newline='\n').write(s)
m=open(os.path.join(H,'moi.html'),encoding='utf-8').read()
os.makedirs(os.path.join(OUT,'moi'),exist_ok=True)
open(os.path.join(OUT,'moi','index.html'),'w',encoding='utf-8',newline='\n').write(m)
print('built',len(s))
