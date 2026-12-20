"""Printable fixed Orla example, derived from the reference fixture."""
from pathlib import Path
import json,subprocess
from PIL import Image
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from xml.sax.saxutils import escape

root=Path(__file__).resolve().parent.parent
m=json.loads(subprocess.check_output(['node',str(root/'tools/fixtures.cjs')]))[0]
p,d=m['settings'],m['data']; colors=m['colors'];plan=m['plan']
path=root/'dist/media/Orla-referencia-para-cotacao.pdf'
c=Canvas(str(path),pagesize=A4)
c.setTitle('Orla | Referência fixa para cotação')
c.setAuthor('Oficina de Corte')
W,H=A4
ink='#243329';muted='#50594e';paper='#f8f4ec';line='#d4cdbd'
def rect(x,y,w,h,fill,stroke=None):
 c.setFillColor(HexColor(fill));c.setStrokeColor(HexColor(stroke or fill));c.rect(x,H-y-h,w,h,stroke=1,fill=1)
def text(x,y,text,size=11,font='Helvetica',color=ink):
 c.setFont(font,size);c.setFillColor(HexColor(color));c.drawString(x,H-y,text)
def para(x,y,s,w,size=10):
 style=ParagraphStyle('body',fontName='Helvetica',fontSize=size,leading=size*1.45,textColor=HexColor(ink))
 ph=Paragraph(s,style);_,rh=ph.wrap(w,900);ph.drawOn(c,x,H-y-rh);return y+rh
def page(n):
 rect(0,0,W,H,paper)
 text(37,31,'OFICINA DE CORTE / REFERÊNCIA FIXA',10,'Helvetica-Bold')
 rect(37,43,W-74,.65,line)
 rect(37,H-42,W-74,.65,line)
 text(37,H-23,'ORLA • COTAÇÃO PRELIMINAR • NÃO AUTORIZA FABRICAÇÃO',8,'Helvetica-Bold',muted)
 text(W-59,H-23,f'{n}/2',8,'Helvetica',muted)
def section(x,y,s):text(x,y,s,13,'Helvetica-Bold')
page(1)
text(37,91,'Armário Orla',40,'Times-Roman')
text(39,112,'Madeira aparente, frente verde-oliva, duas portas de abrir.',11,'Helvetica',muted)
im=Image.open(root/'dist/media/orla.webp').convert('RGB')
c.drawImage(ImageReader(im),37,H-321,width=246,height=182,preserveAspectRatio=True,anchor='c')
section(310,161,'MEDIDAS EM MILÍMETROS')
y=para(310,171,'Caixa: <b>'+ ' × '.join(str(p[k]) for k in ('w','h','d'))+'</b> (L × A × P).<br/>Envelope estimado com frente, fundo e puxador: <b>'+' × '.join(map(str,d['size']))+'</b>.',235,11)
y=para(310,y+15,'MDF de '+str(p['t'])+' mm. Fundo branco de 6 mm sobreposto. Uma prateleira interna. Duas portas com folgas nominais de 2 mm nas bordas e entre folhas, antes da revisão da fita.',235,10)
para(310,y+15,'Imagem do modelo paramétrico, sem escala de impressão. A cor de tela não substitui amostra física.',230,9)
section(37,350,'Lista de peças')
cols=(43,69,240,275,352,451)
headers=('ID','Peça','Qtd.','A × B','MDF','Fita')
rect(37,363,W-74,25,'#e6e9de')
for x,t in zip(cols,headers):text(x,379,t,9,'Helvetica-Bold')
for i,a in enumerate(d['parts']):
 y=389+i*28
 if i%2==0:rect(37,y,W-74,27,'#f0ede4')
 vals=(a['id'],a['name'],str(a['q']),str(a['a'])+' × '+str(a['b']),str(a['t'])+' '+colors[a['color']][0],a['edge'])
 for x,t in zip(cols,vals):text(x,y+17,t,8.8)
y=para(37,536,'A segue o veio em padrões amadeirados. Acabamentos são referências visuais: a madeireira deve indicar o código de chapa e fita equivalentes. Confirmar se a medida pedida deve ser de corte bruto ou da peça acabada com fita.',520,10)
section(37,y+31,'Ferragens para cotar')
y+=40
for name,desc in d['hardware']:
 y=para(37,y,'<b>'+escape(name)+':</b> '+escape(desc),520,9.3)+5
c.showPage()
page(2)
text(37,91,'Chapas e conferência',33,'Times-Roman')
para(37,108,'Distribuição preliminar, não otimizada para o estoque da loja. Parâmetros iniciais: <b>2.750 × 1.850 mm</b>, serra de <b>3 mm</b> e refilo de <b>10 mm</b> por borda. O veio, quando aplicável, acompanha o lado de 2.750 mm neste mapa.',521,10)
for i,s in enumerate(plan['sheets']):
  col=i%2;row=i//2;x=37+col*265;y=168+row*202
  color,t=s['key'].split('|')
  text(x,y,'CHAPA '+str(i+1)+' / '+colors[color][0]+' / '+t+' mm',10,'Helvetica-Bold')
  ratio=245/p['sw'];rect(x,y+12,p['sw']*ratio,p['sh']*ratio,'#ebe7da',line)
  for b in s['cuts']:
   bx=x+b['x']*ratio;by=y+12+b['y']*ratio;bw=b['w']*ratio;bh=b['h']*ratio
   rect(bx,by,bw,bh,colors[color][1],'#45483f')
   if bh>10 and bw>23:text(bx+3,by+10,b['serial'],6,'Helvetica','#101b17')
x=304;y=366
section(x,y,'Antes de aprovar')
for item in ('Confirmar medidas no local, esquadro, nivelamento e rodapé.','Confirmar dimensões de chapa, veio, perda de serra e sequência.','Definir fita, convenção de medidas e folga final das portas.','Selecionar dobradiças, fecho da segunda porta, gabaritos e fixação antitombamento.'):
 y=para(x,y+8,'• '+escape(item),240,9.7)
rect(37,573,W-74,125,'#e7ebdd')
section(50,594,'Retorno esperado da madeireira')
para(50,605,'Preço por chapa e serviço, classificação das sobras, lista final de códigos de MDF e fita e confirmação de quais furações serão feitas. Peça a lista de corte revisada antes de liberar o pedido. Medidas, fixação e carga ainda precisam de validação do fornecedor e montador.',480,10.5)
para(37,718,'<b>Esta folha é fixa.</b> Se mudar o Orla no configurador, use o PDF ou CSV do projeto atualizado no lugar deste exemplo.',520,10)
c.save()
