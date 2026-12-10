FROM node:24-alpine 

WORKDIR /home/node/server

COPY package.json package-lock.json* ./

RUN npm ci

COPY .env ./

RUN npx prisma init --datasource-provider postgresql --output ../generated/prisma

EXPOSE 8082

CMD [ "npm", "run", "start"]



