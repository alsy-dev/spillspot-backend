import {type Request, type Response, type NextFunction} from 'express';
import jwt from 'jsonwebtoken';

type User = {
    user_id: string,
    email: string,
    username: string,
    loggedIn: number
}

export const authenticate = async (req: Request, res: Response, next) => {
    const authHeader = req.headers.authorization
    const token = authHeader && authHeader.split(' ')[1]
    if(token == null) {
        console.log('loh')
        return res.sendStatus(401);
    }
    

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
            console.error("AuthErr:", err);
            return res.sendStatus(403)
        }

        req.user = user as User;
        next();
    })
}
