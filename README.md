# MT2-LABEXAM: Campus Canteen Ordering Application

Node.js, Express.js (Part A) and MongoDB (Part B).

## Run steps
```
npm install
node expressApp.js
```
Server: http://localhost:5000

Part B: start MongoDB, then run `mongosh --file canteen.mongodb.js` (or paste into Compass).

## Endpoints
| Method | URL | Description | Status codes |
|---|---|---|---|
| GET | / | HTML welcome page | 200 |
| GET | /timings | HTML canteen timings | 200 |
| GET | /dishes | All dishes (`?category=Snacks` filters) | 200 |
| GET | /dishes/:id | One dish | 200, 404 |
| POST | /dishes | Add a dish | 201, 400, 409 |
| PUT | /dishes/:id | Update a dish (id unchanged) | 200, 400, 404 |
| DELETE | /dishes/:id | Delete a dish | 200, 404 |
| any | unknown route | JSON message | 404 |

Invalid JSON body returns 400; other server errors return 500.
