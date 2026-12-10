import express, { type Request} from 'express';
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

server.get('/api/review/:place_id', (req: Request<{ place_id: number}>, res) => {
    // if(req.params.place_id < 10)
        return res.send({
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

server.get('/api/reviewn/:place_id', async (req, res) => {
    const place_id = req.params.place_id;

    const reviews = await prisma.reviews.findMany({
        where: { place_id: place_id },
    });

    if(reviews.length == 0) return res.status(404).send(`Review untuk place_id=${place_id} tidak ditemukan`);

    const users = await prisma.users.findMany({
        select: {user_id: true, username: true}
    });

    let usersObj = {};
    for(const element of users) usersObj[element.user_id] = element.username;

    let reviewRet = [];
    let totalRating = 0;
    for(const review of reviews) {
        totalRating += review.rating;
        let newOut = {
            nama: usersObj[review.user_id],
            judul: review.title,
            deskripsi: review.content,
            rating: review.rating
        };
        reviewRet.push(newOut);
    }

    return res.send({
        rating: totalRating/reviews.length,
        jumlah: reviews.length,
        konten: reviewRet
    });
});

// server.get('/api/places/')
server.post('/api/reviews/create', authenticate, async (req, res) => {
    const title = req.body.title;
    const content = req.body.content;
    const rating = req.body.rating;
    const place_id = req.body.place_id;

    let errorMsg = {};
    if(!rating) errorMsg['rating_required'] = 'rating is required';
    if(!place_id) errorMsg['place_id_required'] = 'place_id is required';

    if(Object.keys(errorMsg).length > 0) return res.status(400).send(errorMsg);

    const reviews = await prisma.reviews.create({
        data: {
            title: title,
            content: content,
            rating: rating,
            place_id: place_id,
            user_id: req.user.user_id,
        }
    });

    return res.send({message: 'reviews berhasil ditambahkan'});
});

server.post('/api/places/create', authenticate, upload.single('image'), async (req, res) => {
    const name = req.body.name;
    const categories = req.body.categories;
    const lat = req.body.lat;
    const long = req.body.long;
    const tags = req.body.tags;
    const deskripsi = req.body.deskripsi;
    const alamat = req.body.alamat;
    const parkir = req.body.parkir;

    let errorMsg = {};
    if(!name) errorMsg['name_error']='name is required';
    if(!categories) errorMsg['categories_error']='categories is required';
    if(!alamat) errorMsg['alamat_error']='alamat is required';
    if(!lat) errorMsg['lat_error']='lat is required';
    if(!long) errorMsg['long_error']='long is required';

    if(Object.keys(errorMsg).length > 0) return res.status(400).send(errorMsg);

    console.log("Current user:", req.user);
    const place = await prisma.places.create({
        data: {
            name: name,
            categories: categories,
            alamat: alamat,
            tags: tags,
            deskripsi: deskripsi,
            owner: req.user.user_id,
            lat: Number(lat),
            long: Number(long),
            parkir_api: parkir
        }
    });

    const imageExt = req.file.originalname.split('.').at(-1);

    fs.rename('./uploads/'+req.file.filename, `./uploads/${place.place_id}.${imageExt}`, 
    (err) => {
        if(err) {
            console.error("Error writing image:", err);
            return res.sendStatus(500);
        }

        return res.send({ message: "place added successfully!"});
    })
});

server.get('/api/places/:place_id', async (req, res) => {
    const place_id = req.params.place_id;
    
});

server.use(authenticate);

server.get('/test-auth', async (req, res) => {
    res.send('ay');
})

server.listen(port, () => {
    console.log(`App listening at http://localhost:${port}`);
});

