import express from 'express';

const server = express();

const port = process.env.PORT || 8080;

server.get('/', (req, res) => {
    res.send('Hello, World');
});




server.listen(port, () => {
    console.log(`App listening at http://localhost:${port}`);
});


