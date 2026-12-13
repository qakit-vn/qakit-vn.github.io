#!/usr/bin/env python3
"""Build: python3 _src/build.py .  -> index.html, moi/index.html
Thứ tự tên: cô dâu trước (NAME_ORDER='bride'). Đổi thành 'groom' để đảo lại chú rể trước."""
import os, sys, urllib.parse as up
H=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(H)
BASE='https://qakit-vn.github.io/cuoi/dieuthu-minhduc/'
q=up.quote
NAME_ORDER='bride'  # 'bride' -> Diệu Thu & Minh Đức ; 'groom' -> Minh Đức & Diệu Thu
BRIDE=dict(N='Diệu Thu', S='Maria Diệu Thu')
GROOM=dict(N='Minh Đức', S='Phê-rô Minh Đức')
first,second=(BRIDE,GROOM) if NAME_ORDER=='bride' else (GROOM,BRIDE)
BG_DC='TDP Lã Điền, Phường Vị Khê, tỉnh Ninh Bình'
BT_DC='Thôn Đông Xá, xã Bắc Đông Hưng, tỉnh Hưng Yên'
def maps(a): return 'https://www.google.com/maps/search/?api=1&query='+q(a)
def cal(title,start,end,loc):
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+q(title)+'&dates='+start+'/'+end+'&location='+q(loc)+'&details='+q(BASE,safe='')
# 10:30 giờ VN = 03:30 UTC
rep={
 'N1':first['N'],'N2':second['N'],'S1':first['S'],'S2':second['S'],
 'BG_BO':'Đoàn Hữu Giáp','BG_ME':'Tô Thị Thêu','BT_BO':'Nguyễn Văn Quý','BT_ME':'Nguyễn Thị Nga',
 'BG_DC':BG_DC.replace('Vị Khê','Vị&nbsp;Khê').replace('Lã Điền','Lã&nbsp;Điền').replace('Ninh Bình','Ninh&nbsp;Bình'),'BT_DC':BT_DC.replace('Đông Xá','Đông&nbsp;Xá').replace('Đông Hưng','Đông&nbsp;Hưng').replace('Hưng Yên','Hưng&nbsp;Yên'),
 'BG_DC_EV':BG_DC.replace('Vị Khê','Vị&nbsp;Khê').replace('Lã Điền','Lã&nbsp;Điền').replace('tỉnh Ninh Bình','<span style="white-space:nowrap">tỉnh Ninh&nbsp;Bình</span>'),
 'BASE':BASE,'URL':BASE,
 'GMAP':maps(BG_DC),
 'MCAL_T':q('Thánh Lễ Hôn Phối '+first['N']+' & '+second['N']),
 'ACAL':cal('Lễ Ăn Hỏi '+first['N']+' & '+second['N'],'20270102T003000Z','20270102T020000Z','Tư gia nhà gái, '+BG_DC),
 'VCAL':cal('Lễ Vu Quy '+first['N']+' & '+second['N'],'20270103T003000Z','20270103T020000Z','Tư gia nhà gái, '+BG_DC),
 'GCAL':cal('Khai tiệc '+first['N']+' & '+second['N'],'20270102T033000Z','20270102T063000Z','Tư gia nhà gái, '+BG_DC),
}
s=open(os.path.join(H,'template.html'),encoding='utf-8').read()
for k,v in rep.items(): s=s.replace('{{'+k+'}}',v.replace('&','&amp;') if k in ('GMAP','GCAL','MCAL_T','ACAL','VCAL') else v)
s=s.replace('%7B%7BBASE%7D%7D',q(BASE,safe=''))
assert '{{' not in s, [s[i:i+30] for i in range(len(s)) if s.startswith('{{',i)][:5]
open(os.path.join(OUT,'index.html'),'w',encoding='utf-8',newline='\n').write(s)
m=open(os.path.join(H,'moi.html'),encoding='utf-8').read()
os.makedirs(os.path.join(OUT,'moi'),exist_ok=True)
open(os.path.join(OUT,'moi','index.html'),'w',encoding='utf-8',newline='\n').write(m)
print('built',len(s))
