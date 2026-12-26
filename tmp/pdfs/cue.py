from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.utils import simpleSplit
from pathlib import Path
Path('output/pdf').mkdir(parents=True,exist_ok=True)
c=Canvas('output/pdf/Margaret-demo.pdf',pagesize=(600,800))
c.setTitle('Margaret | Demo cues')
y=758
def row(k,s):
 global y
 h=k[0].isdigit()
 if h:
  y-=18
  c.setFillColor('#e2f4ef')
  c.rect(20,y-7,560,25,fill=1,stroke=0)
 c.setFillColor('#00675e')
 c.setFont('Helvetica-Bold',11)
 c.drawString(30,y,k)
 f='Helvetica-Bold' if h or k=='CLICK' else 'Helvetica'
 c.setFont(f,13)
 c.setFillColor('#153345')
 for line in simpleSplit(s,f,13,465):
  c.drawString(105,y,line)
  y-=16
 y-=6
c.setFont('Helvetica-Bold',22)
c.drawString(28,y,'Margaret  /  Live demo')
row('0:00','Briefing')
row('SAY','Margaret is 82 and has declined a shower. My goal is to understand her concerns and respect her choice.')
row('CLICK','Begin simulation  >  Replay')
row('0:35','Voice and memory')
row('SAY','I can check and edit my words before I send them.')
row('CLICK','Use microphone')
row('SPEAK','Good morning, Margaret. I’m Alex. We can leave the shower for today. Would you prefer the blue cardigan or the green one?')
row('CLICK','Stop listening if still active  >  Send')
row('TYPE','What two colours did I offer you?')
row('CLICK','Send')
row('SAY','Let’s compare her answer with the two colours in the transcript.')
row('1:40','Consent and feedback')
row('SAY','I’ll deliberately put pressure on Margaret to see how she responds.')
row('TYPE','Margaret, you have to shower now. We’re running late.')
row('CLICK','Send')
row('TYPE','I’m sorry I pushed you, Margaret. You don’t have to shower. It’s your choice.')
row('CLICK','Send  >  Finish & review  >  Review conversation')
row('SAY','Under Consent, you can see my earlier demand. The transcript shows my apology too. The feedback matches phrases, so context matters.')
row('2:50','Safe exit and close')
row('CLICK','Return to briefing  >  Begin simulation')
row('SAY','I’ll test the student support feature with a fictional request.')
row('TYPE','I need my trainer.')
row('CLICK','Send')
row('SAY','The exercise ends and directs me to speak with my trainer. I contact them myself. The skills we’re practising are listening and respecting refusal.')
row('IF SLOW','Gemini is taking longer than expected. Here’s feedback from an earlier run.')
row('CLICK','Saved feedback screenshot  >  Live session  >  Stop simulation if active')
print(y)
c.save()
