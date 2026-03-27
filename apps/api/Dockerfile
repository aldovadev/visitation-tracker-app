#BUILD STAGE USING NODE
FROM node:18.16
WORKDIR /app
COPY package*.json ./

RUN npm install

COPY ./ ./

EXPOSE 3000

#RUN APP STAGE USING NODE
CMD ["npm", "start"]

