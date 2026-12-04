"""Check the built single-origin deployment using an isolated temporary database."""
import os,sys,tempfile,re
from pathlib import Path
from fastapi.testclient import TestClient
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp:
    os.environ['DATABASE_URL']='sqlite:///'+str(Path(temp)/'deployment.db')
    os.environ['UPLOAD_DIR']=str(Path(temp)/'photos')
    os.environ['GEMINI_API_KEY']=''
    os.environ['FRONTEND_DIST']=str(root/'frontend'/'dist')
    os.environ['CORS_ORIGINS']='https://unikhil-codes.github.io'
    sys.path.insert(0,str(root/'backend'))
    from main import app
    c=TestClient(app)
    checks=0
    def check(condition,message):
        global checks
        assert condition,message
        checks+=1
        print('PASS',message)
    html=c.get('/')
    check(html.status_code==200 and '<title>AgriNova' in html.text,'FastAPI serves the built frontend')
    asset=re.search(r'src="([^"]+\.js)"',html.text).group(1)
    check(c.get(asset).status_code==200,'Built JavaScript is served from the same origin')
    check(c.get('/images/farm-world.jpg').status_code==200,'Farm landscape is served')
    check(c.get('/api/health').json()['status']=='ready','Health check works with frontend mounted')
    check(c.get('/api/crops').status_code==401,'Static mount does not bypass API authentication')
    cors=c.options('/api/crops',headers={'Origin':'https://unikhil-codes.github.io','Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'X-AgriNova-Session'})
    check(cors.status_code==200 and cors.headers.get('access-control-allow-origin')=='https://unikhil-codes.github.io','Explicit Pages origin and session header pass CORS preflight')
    forbidden=c.options('/api/crops',headers={'Origin':'https://untrusted.invalid','Access-Control-Request-Method':'GET'})
    check('access-control-allow-origin' not in forbidden.headers,'Unlisted origins are not granted CORS access')
    check(c.get('/.env').status_code==404,'Server environment file is not publicly served')
    check(c.get('/api/status').json()['gemini_configured'] is False,'Missing Gemini key stays an honest unavailable state')
    print(f'\n{checks} deployment checks passed. No real-user data was modified.')
