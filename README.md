# map-point-new

BACK END PROJECT SETUP

STEP 1
cd map-point-backend

STEP 2
npm i 

STEP 3
Create .env file from env.example file

STEP 4
Need to install Postgress  
STart PG admin
Create DB (mappoints)
Store all those thing in side .env file

STEP 5
Now you can start App
npm run start:dev

STEP 6
createing data

  EndPOINT
  http://localhost:3000/users
  POST 
  {
    "name": "GNFC Township",
    "email": "gnfc@example.com",
    "password": "gnfc123",
    "status": "offline", // status to use filter online providers we have 2 status `online` and offline
    "lat": 21.7289,
    "lng": 73.0162,
    "roles": "provider" // we have 3 roles `client` which will book cars, `provider` which provide car service
  }

Now your backend will Start


FRONTEND SETUP PROJECT

STEP 1
cd map-point-frontend

STEP 2
npm i 

STEP 3
Create .env file from env.example file

STEP 4
npm run dev



