FROM node:24-alpine 

WORKDIR /home/node/server

COPY package.json package-lock.json* ./

RUN npm ci --only=production

COPY . .

EXPOSE 8082

CMD [ "node" , "server.js"]



