import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';


dotenv.config();

const server = express();

server.use(express.json());
server.use(express.urlencoded({ extended: true }))

const port = process.env.PORT || 8080;


server.post('/login', (req, res) => {
    const username = req.body.username;
    const user = { name: username }
    const accessToken = jwt.sign(user, process.env.ACCESS_TOKEN_SECRET)
    res.json({accessToken: accessToken})
});

const authenticate = (req, res, next) => {
    const authHeader = req.headers['Authorization']
    const token = authHeader && authHeader.split(' ')[1]
    if(token == null) return res.sendStatus(401);

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) return res.sendStatus(403)
        req.user = user;
        next();
    })
}

server.get('/api/review/')

mongoose.connect(`mongodb://${process.env.MONGO_USER}:${process.env.MONGO_PASS}@mongodb:27017/spillspot?authSource=admin`)

server.listen(port, () => {
    console.log(`App listening at http://localhost:${port}`);
    console.log("DAWG", process.env.MONGO_INITDB_ROOT_PASSWORD)
});


