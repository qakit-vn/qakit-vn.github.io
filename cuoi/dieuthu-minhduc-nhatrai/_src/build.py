#!/usr/bin/env python3
"""Build: python3 _src/build.py .  -> index.html, moi/index.html
Bản NHÀ TRAI của thiệp Diệu Thu & Minh Đức.
Thứ tự tên: chú rể trước (NAME_ORDER='groom'). Đổi thành 'bride' để cô dâu đứng trước.
Mừng cưới: điền GIFT bên dưới (và đặt ảnh QR vào img/) để hiện lại mục mừng cưới + nút Mừng cưới."""
import os, sys, urllib.parse as up
H=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(H)
BASE='https://qakit-vn.github.io/cuoi/dieuthu-minhduc-nhatrai/'
q=up.quote
NAME_ORDER='groom'  # 'groom' -> Minh Đức & Diệu Thu ; 'bride' -> Diệu Thu & Minh Đức
BRIDE=dict(N='Diệu Thu', S='Maria Diệu Thu')
GROOM=dict(N='Minh Đức', S='Phê-rô Minh Đức')
first,second=(BRIDE,GROOM) if NAME_ORDER=='bride' else (GROOM,BRIDE)
# Mừng cưới nhà trai: để trống khi chưa có QR. Ví dụ:
# GIFT=dict(side='Nhà trai', name='Minh Đức', bank='...', bin='...', account='...', owner='...', qr='img/qr-nhatrai.png', qr_download='QR-mung-cuoi-Minh-Duc.png')
GIFT=None
BG_DC='TDP Lã Điền, Phường Vị Khê, tỉnh Ninh Bình'
BT_DC='Thôn Đông Xá, xã Bắc Đông Hưng, Tỉnh Hưng Yên'
def maps(a): return 'https://www.google.com/maps/search/?api=1&query='+q(a)
def cal(title,start,end,loc):
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+q(title)+'&dates='+start+'/'+end+'&location='+q(loc)+'&details='+q(BASE,safe='')
def nb(a): return a.replace('Đông Xá','Đông&nbsp;Xá').replace('Đông Hưng','Đông&nbsp;Hưng').replace('Hưng Yên','Hưng&nbsp;Yên')
gift_on=bool(GIFT and GIFT.get('account') and GIFT.get('qr'))
rep={
 'N1':first['N'],'N2':second['N'],'S1':first['S'],'S2':second['S'],
 'BN':BRIDE['N'],'BS':BRIDE['S'],'GN':GROOM['N'],'GS':GROOM['S'],
 'BG_BO':'Đoàn Hữu Giáp','BG_ME':'Tô Thị Thêu','BT_BO':'Nguyễn Văn Quý','BT_ME':'Nguyễn Thị Nga',
 'BG_DC':BG_DC.replace('Vị Khê','Vị&nbsp;Khê').replace('Lã Điền','Lã&nbsp;Điền').replace('Ninh Bình','Ninh&nbsp;Bình'),
 'BT_DC':nb(BT_DC),
 'BT_DC_EV':BT_DC.replace('Đông Xá','Đông&nbsp;Xá').replace('Đông Hưng','Đông&nbsp;Hưng').replace('Tỉnh Hưng Yên','<span style="white-space:nowrap">Tỉnh Hưng&nbsp;Yên</span>'),
 'BASE':BASE,'URL':BASE,
 'BTMAP':maps(BT_DC),
 'MCAL_T':q('Thánh Lễ Hôn Phối '+first['N']+' & '+second['N']),
 # 6:00 giờ VN 03/01 = 23:00 UTC 02/01 ; 9:00 giờ VN 03/01 = 02:00 UTC 03/01
 'RCAL':cal('Lễ Rước Dâu '+first['N']+' & '+second['N'],'20270102T230000Z','20270103T010000Z','Tư gia nhà trai, '+BT_DC),
 'GCAL':cal('Khai tiệc '+first['N']+' & '+second['N'],'20270103T020000Z','20270103T050000Z','Tư gia nhà trai, '+BT_DC),
}
if gift_on:
    rep.update({'GIFT_SIDE':GIFT.get('side','Nhà trai'),'GIFT_NAME':GIFT.get('name',GROOM['N']),'GIFT_BANK':GIFT.get('bank',''),
                'GIFT_ACC':GIFT['account'],'GIFT_OWNER':GIFT.get('owner',''),'GIFT_QR':GIFT['qr'],'GIFT_QRDL':GIFT.get('qr_download',os.path.basename(GIFT['qr']))})
URLKEYS=('GMAP','GCAL','MCAL_T','RCAL','BTMAP')
def fill(s):
    for k,v in rep.items(): s=s.replace('{{'+k+'}}',v.replace('&','&amp;') if k in URLKEYS else v)
    return s
s=open(os.path.join(H,'template.html'),encoding='utf-8').read()
for tag in ('GIFT','NOGIFT'):
    a,b='<!--'+tag+'_START-->','<!--'+tag+'_END-->'
    while a in s:
        i=s.index(a); j=s.index(b,i)+len(b)
        keep=(tag=='GIFT')==gift_on
        s=s[:i]+(s[i+len(a):j-len(b)] if keep else '')+s[j:]
s=fill(s)
s=s.replace('%7B%7BBASE%7D%7D',q(BASE,safe=''))
assert '{{' not in s, [s[i:i+30] for i in range(len(s)) if s.startswith('{{',i)][:5]
open(os.path.join(OUT,'index.html'),'w',encoding='utf-8',newline='\n').write(s)
m=fill(open(os.path.join(H,'moi.html'),encoding='utf-8').read())
os.makedirs(os.path.join(OUT,'moi'),exist_ok=True)
open(os.path.join(OUT,'moi','index.html'),'w',encoding='utf-8',newline='\n').write(m)
print('built',len(s),'gift' if gift_on else 'no gift')
