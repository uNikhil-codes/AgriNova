"""Run: python tests/test_api.py. All records and photos live in a temporary directory."""
import os, sys, io, tempfile
from pathlib import Path
from fastapi.testclient import TestClient
from PIL import Image
with tempfile.TemporaryDirectory() as temp:
    os.environ['DATABASE_URL']='sqlite:///'+str(Path(temp)/'checks.db')
    os.environ['UPLOAD_DIR']=str(Path(temp)/'photos')
    os.environ['GEMINI_API_KEY']=''
    sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'backend'))
    from main import app,engine,DB,User,Crop,Listing,Checkin
    from sqlalchemy import select,func
    c=TestClient(app);count=0
    def check(condition,message):
        global count
        assert condition,message
        count+=1;print('PASS',message)
    with DB() as db:
        check(db.scalar(select(func.count()).select_from(User))==0,'No pre-created accounts')
        check(db.scalar(select(func.count()).select_from(Crop))==0,'No pre-created crop records')
        check(db.scalar(select(func.count()).select_from(Listing))==0,'No example marketplace listings')
    check(c.post('/api/auth/demo/farmer').status_code==404,'Demo-login endpoint removed')
    check(c.get('/api/crops').status_code==401,'Unauthenticated access blocked')
    def signup(email,role,name):
        r=c.post('/api/auth/signup',json={'name':name,'email':email,'password':'IntegrationPassword!','role':role})
        check(r.status_code==200,f'{role} signup needs only name, email, password and role')
        check(r.json()['user']['phone']=='' and r.json()['user']['location']=='','Contact details are not invented')
        return {'Authorization':'Bearer '+r.json()['token']}
    farmer=signup('integration-farmer@test.invalid','farmer','Integration Farmer')
    check(c.get('/api/health').json()['status']=='ready','Public deployment health endpoint works')
    check(c.get('/api/crops',headers={'X-AgriNova-Session':farmer['Authorization'].removeprefix('Bearer ')}).status_code==200,'Session header fallback works through preview proxies')
    vendor=signup('integration-vendor@test.invalid','vendor','Integration Vendor')
    outsider=signup('integration-other@test.invalid','farmer','Integration Other')
    check(c.get('/api/crops',headers=farmer).json()==[],'New farmer starts with empty workspace')
    check(c.post('/api/gemini/test',headers=farmer).status_code==400,'Gemini connection test clearly reports a missing backend key')
    check(c.get('/api/listings',headers=vendor).json()==[],'New vendor sees no fabricated listings')
    check(c.post('/api/auth/login',json={'email':'integration-farmer@test.invalid','password':'wrong','role':'farmer'}).status_code==401,'Wrong password rejected')
    check(c.post('/api/auth/login',json={'email':'integration-farmer@test.invalid','password':'IntegrationPassword!','role':'vendor'}).status_code==403,'Login enforces selected account role')
    check(c.post('/api/auth/login',json={'email':'integration-farmer@test.invalid','password':'IntegrationPassword!','role':'farmer'}).status_code==200,'Real farmer login succeeds')
    image=io.BytesIO();Image.new('RGB',(80,80),'green').save(image,format='JPEG')
    def photo():return {'image':('field.jpg',image.getvalue(),'image/jpeg')}
    check(c.post('/api/observations',headers=vendor,files=photo()).status_code==403,'Vendor cannot upload farmer observations')
    check(c.post('/api/observations',headers=farmer).status_code==422,'Photo is the only required observation input')
    check(c.post('/api/observations',headers=farmer,files={'image':('bad.jpg',b'not a photo','image/jpeg')}).status_code==400,'Invalid image rejected')
    soil_image=io.BytesIO();Image.new('RGB',(80,80),(120,75,35)).save(soil_image,format='JPEG')
    r=c.post('/api/observations',headers=farmer,files={**photo(),'soil_image':('soil.jpg',soil_image.getvalue(),'image/jpeg')})
    check(r.status_code==200,'Crop and separate soil photo upload succeeds without sensor readings')
    cid=r.json()['crop_id'];x=r.json()['observation']
    check(x['soil_image'].startswith('/media/'),'Separate soil photo is saved with the observation')
    check(x['soil_analysis']['source']=='unavailable','Soil photo is not given a fabricated classification when Gemini is not configured')
    check(all(x[k] is None for k in ['moisture','ph','temperature','humidity']),'Unknown sensor readings remain null, not zero')
    check(x['analysis']['source']=='recorded' and x['analysis']['stress']=='Not assessed','No key means no fabricated photo diagnosis')
    check(len(c.get('/api/crops',headers=farmer).json())==1,'First upload automatically creates a crop record')
    with DB() as db:
        crop=db.get(Crop,cid)
        check(crop.area==0 and crop.duration==0 and crop.soil_type=='','No acreage, soil type or growth duration is inferred')
    check(c.post('/api/observations',headers=outsider,data={'crop_id':cid},files=photo()).status_code==404,'Crop ownership enforced for follow-up upload')
    r=c.post('/api/observations',headers=farmer,data={'crop_id':cid,'moisture':0,'notes':'Actual reading from the device.'},files=photo())
    check(r.status_code==200,'A single optional sensor value is accepted')
    x=r.json()['observation']
    check(x['moisture']==0 and x['ph'] is None,'A true zero is distinguished from a missing value')
    check(x['notes']=='Actual reading from the device.','User notes are preserved')
    check(len(c.get('/api/crops',headers=farmer).json()[0]['checkins'])==2,'Follow-up photo joins the existing crop timeline')
    check(c.post('/api/observations',headers=farmer,data={'crop_id':cid,'humidity':101},files=photo()).status_code==422,'Out-of-range sensors rejected')
    check(c.patch(f'/api/crops/{cid}',headers=farmer,json={'name':'My field','interval':5}).status_code==200,'Crop name and five-day cadence can be changed optionally')
    check(c.post(f'/api/crops/{cid}/checkins/{x["id"]}/reanalyze',headers=farmer).status_code==400,'Re-analysis explicitly reports missing Gemini connection')
    sell={'crop_id':cid,'quantity':500,'price':100,'ready':False}
    check(c.post('/api/listings',headers=farmer,json=sell).status_code==400,'Seller must confirm the crop is harvested')
    check(c.post('/api/listings',headers=outsider,json={**sell,'ready':True}).status_code==404,'Cannot list another farmer crop')
    r=c.post('/api/listings',headers=farmer,json={**sell,'ready':True})
    check(r.status_code==200,'Only quantity, price and harvest confirmation are needed to list')
    lid=r.json()['id'];l=c.get('/api/listings',headers=vendor).json()[0]
    check(l['image'].startswith('/media/') and l['farmer']=='Integration Farmer','Listing uses the actual farmer and uploaded field photo')
    check(c.post('/api/orders',headers=farmer,json={'listing_id':lid,'quantity':10}).status_code==403,'Only vendor accounts can purchase')
    check(c.post('/api/orders',headers=vendor,json={'listing_id':lid,'quantity':501}).status_code==400,'Excessive quantity rejected')
    r=c.post('/api/orders',headers=vendor,json={'listing_id':lid,'quantity':200})
    check(r.status_code==200,'Vendor can request a harvest');oid=r.json()['id']
    check(c.post('/api/orders',headers=vendor,json={'listing_id':lid,'quantity':200}).status_code==409,'Duplicate active request rejected')
    check(c.get('/api/orders',headers=outsider).json()==[],'Order contact information is hidden from unrelated users')
    order=c.get('/api/orders',headers=vendor).json()[0]
    check(order['farmer']['email']=='integration-farmer@test.invalid' and order['farmer']['phone']=='','Buyer gets actual email without an invented phone number')
    check(c.patch(f'/api/orders/{oid}',headers=vendor,json={'action':'accept'}).status_code==400,'Vendor cannot accept their own request')
    check(c.patch(f'/api/orders/{oid}',headers=farmer,json={'action':'accept'}).status_code==200,'Farmer accepts request')
    check(c.get('/api/listings',headers=vendor).json()[0]['quantity']==300,'Acceptance reserves stock')
    check(c.patch(f'/api/orders/{oid}',headers=vendor,json={'action':'cancel'}).status_code==200,'Accepted request can be cancelled')
    check(c.get('/api/listings',headers=vendor).json()[0]['quantity']==500,'Cancellation restores stock')
    oid=c.post('/api/orders',headers=vendor,json={'listing_id':lid,'quantity':500}).json()['id']
    c.patch(f'/api/orders/{oid}',headers=farmer,json={'action':'accept'})
    check(c.patch(f'/api/orders/{oid}',headers=farmer,json={'action':'complete'}).status_code==200,'Farmer completes accepted request')
    check(c.get('/api/listings',headers=vendor).json()==[],'Sold-out crop is no longer shown as available')
    report=c.get('/api/reports/download',headers=farmer)
    check(report.status_code==200 and 'text/csv' in report.headers.get('content-type',''),'Signed-in user can download a CSV activity report')
    check('Soil photo' in report.text and 'Purchase request' in report.text,'CSV report includes soil-photo and marketplace/request columns')
    batch=c.post('/api/observations/batch',headers=farmer,files=[('images',('field-a.jpg',image.getvalue(),'image/jpeg')),('images',('field-b.jpg',image.getvalue(),'image/jpeg')),('images',('field-c.jpg',image.getvalue(),'image/jpeg'))],data={'language':'kn'})
    check(batch.status_code==200 and batch.json()['count']==3,'Multiple field photos are accepted in one batch request')
    check(len(batch.json()['observations'])==3,'Every uploaded photo is saved in the crop history')
    check(batch.json()['analysis']['source']=='recorded','Batch without Gemini reports that no AI comparison was made')
    check('ಫೋಟೋಗಳನ್ನು' in batch.json()['analysis']['summary'],'Kannada batch fallback is farmer-readable and localized')
    c.post('/api/auth/logout',headers=farmer)
    check(c.get('/api/me',headers=farmer).status_code==401,'Sign-out invalidates the session')
    engine.dispose()
    print(f'\n{count} isolated checks passed. No preview accounts or records were created.')
