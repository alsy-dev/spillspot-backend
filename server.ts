import express from 'express';
import dotenv from 'dotenv';
import { prisma } from './lib/prisma.ts';
import authRoutes
 from './routes/auth.ts';
import { authenticate } from './middleware/middleware.ts';
import multer from 'multer';
import fs from 'fs';

dotenv.config();

const server = express();
const serverRouter = express.Router();
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET as string;
const upload = multer({ dest: 'uploads/'});

server.use(express.json());
server.use(express.urlencoded({ extended: false }));

const port = process.env.PORT || 8080;

server.get('/', async (req, res) => {
    res.send('Hello, World')
;});

server.use('/auth', authRoutes);

server.get('/api/review/:place_id', (req, res) => {
    res.send({
        rating: 48,
        jumlah: 2,
        konten: [
            {
                nama: 'User1',
                judul: 'Oke',
                deskripsi: 'lorem ipsum',
                rating: 50
            },
            {
                nama: 'kucing',
                judul: 'Bagus',
                deskripsi: 'lorem ipsum',
                rating: 46
            }
        ]        
    })
}) 

server.post('/api/places/create', authenticate, upload.single('image'), async (req, res) => {
    const name = req.body.name;
    const categories = req.body.categories;
    const lat = req.body.lat;
    const long = req.body.long;
    const tags = req.body.tags;
    const deskripsi = req.body.deskripsi;
    const alamat = req.body.alamat;

    let errorMsg = {};
    if(!name) errorMsg['name_error']='name is required';
    if(!categories) errorMsg['categories_error']='categories is required';
    if(!alamat) errorMsg['alamat_error']='alamat is required';
    if(!lat) errorMsg['lat_error']='lat is required';
    if(!long) errorMsg['long_error']='long is required';

    if(Object.keys(errorMsg).length > 0) return res.status(400).send(errorMsg);

    
    const imageExt = req.file.originalname.split('.').at(-1);
    

    fs.rename('./uploads/'+req.file.filename, `./uploads/img-${Date.now()}.${imageExt}`, 
    (err) => {
        if(err) console.error(err);
    })
    //     req.file.orig
    
    return res.send(req.file.originalname);
});

server.use(authenticate);

server.get('/test-auth', async (req, res) => {
    res.send('ay');
})

server.listen(port, () => {
    console.log(`App listening at http://localhost:${port}`);
});

