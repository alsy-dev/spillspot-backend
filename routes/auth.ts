import express, { type Request, type Response, type NextFunction } from "express";
import { prisma } from "../lib/prisma.ts";
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET as string;
const router = express.Router();

const containsAlNum = (password: string) => {
    let al = false;
    let nu = false;
    for(let i = 0; i < password.length; ++i) {
        let code = password.charCodeAt(i);
        al = al || (code > 64 && code < 91) || (code > 96 && code < 123);
        nu = nu || (code > 47 && code < 58);

        // console.log(`${password.at(i)} (code=${code}) al=${al} nu=${nu}`)
        if(al && nu) return true;
    }
    return false;
}


router.post('/register', async (req, res) => {
    const email = req.body.email;
    const password = req.body.password;
    const username = req.body.username;

    const userExist = await prisma.users.findFirst({ where: {email: email}});
    if(userExist) {
        return res.status(400).send({ message: 'Email telah terdaftar' });
    } 

    let errorMsg = {
        password_too_short: '',
        password_no_alnum: ''
    };
    if(password.length < 8) {
        console.log("password_too_short")
        errorMsg.password_too_short = "Password minimal harus terdiri dari 8 karakter";
    }
    
    if(!containsAlNum(password)) {
        console.log("password_must_alnum")
        errorMsg.password_no_alnum = "Password harus mengandung alphabet dan angka";
    }

        console.log("Error MSg:", errorMsg)
    if(errorMsg.password_too_short || errorMsg.password_no_alnum) {
        return res.status(400).send(errorMsg);
    }

    const hash_pwd: string = await bcrypt.hash(password, 10);

    const user = await prisma.users.create({
        data: {
            email: email,
            username: username,
            password: hash_pwd,
        }
    })

    console.log(user);

    const token = await jwt.sign({
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        loggedIn: Date.now(),
    }, ACCESS_TOKEN_SECRET);

    return res.send({ 
        message: 'User berhasil dibuat',
        accessToken: token
    });
})

router.post('/login', async (req, res) => {
    const email = req.body.email;
    const password = req.body.password;

    // let hash_pwd: string = await bcrypt.hash(password, 10);

    const dbUser = await prisma.users.findFirst({ where: { email: email }});
    if(!dbUser) {
        return res.status(404).send({ message: 'User tidak ditemukan. Silahkan registrasi terlebih dahulu'});
    }

    const checkPassword = await bcrypt.compare(password, dbUser.password)

    if(!checkPassword) {
        return res.status(401).send({ message: 'Email / Password Salah :('});
    }

    const user = {
        user_id: dbUser.user_id, 
        username: dbUser.username, 
        email: dbUser.email, 
        loggedIn: Date.now()
    };

    const accessToken = jwt.sign(user, ACCESS_TOKEN_SECRET);
    res.json({ 
        username: user.username,
        email: user.email,
        user_id: user.user_id,
        accessToken: accessToken 
    });
});

router.post('/logout', async (req, res) => {
    
    const authorization = req.headers.authorization
    if(!authorization) {
        return res.status(400).send({ message: "Missing Authorization Header" });
    }


    const auth_value = authorization.split(' ');
    if(auth_value.length < 2) {
        return res.status(400).send({ message: "Invalid Authorization Data" });
    }

    const token = auth_value[1];

    try {
        const verification = jwt.verify(token, ACCESS_TOKEN_SECRET) as any;
        const { user_id, email, username, loggedIn } = verification;
        
        const dbUser = await prisma.users.findFirst({ where: {user_id: user_id}});
        if(!dbUser) {
            return res.send(400).send({ message: 'ari maneh saha?' });
        }

        console.log("Verification:", verification);
        console.log("DB User:", dbUser);
        console.log("LoggedIn:", loggedIn);
        console.log(dbUser.logged_out.getTime());

        if(!dbUser.logged_out || dbUser.logged_out.getTime() < Number(loggedIn)) {
            const update = await prisma.users.updateMany({
                where: { user_id: dbUser.user_id},
                data: { logged_out: (new Date())}
            })
            return res.send({ message: 'logged out'});
        } else {
            return res.status(400).send({ message: 'already logged out' });
        }
        
    } catch(err) {
        if(err.message && err.message == 'invalid token') {
            return res.status(400).send({ message: 'Invalid token' });
        }
        return res.status(500).send("ERRIR");
    }
});

export default router;