# TriPod-SERVER

This repo is for the back-end of the main project, which hosts all routes and data for the front-end to use.
Feel free to checkout the main project here: https://github.com/nickhuynhq/tripod-client

Please use this link to demo the live site!
https://tripod.nickhuynhq.com

## Tech Stack

![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)
![Express](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Heroku](https://img.shields.io/badge/Heroku-430098?style=for-the-badge&logo=heroku&logoColor=white)


## Installation

1. Clone this repository.
```$ git clone https://git@github.com:nickhuynhq/tripod-server.git```


2. Run `npm install` from inside the client directory.


```bash
$ cd tripod-server
$ npm install
```

3. Create your own .env file
```
PORT = "PORT"
CONNECTION_URL = "YOUR DATABASE CONNECTION URL HERE"
SECRET_KEY = "A LONG RANDOM SECRET"
GOOGLE_CLIENT_ID = "YOUR GOOGLE OAUTH CLIENT ID (same as the client app)"
```

4. Start Server (requires Node 20+; `npm run dev` restarts on changes)
```$ npm start```

## Author

Nicholas Huynh [@nickhuynhq](https://github.com/nickhuynhq)
