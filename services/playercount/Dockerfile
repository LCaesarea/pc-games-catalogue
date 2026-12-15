# playercount — a small Express service. Same shape as the Strapi image: start
# from a prepared Node image rather than installing Node ourselves.
FROM node:22-slim

ENV NODE_ENV=production

WORKDIR /opt/app

# Only the two package files first, so Docker can skip the install on a rebuild
# when nothing about the dependencies has changed.
COPY package.json package-lock.json ./

# npm ci installs the exact versions in package-lock.json.
RUN npm ci --omit=dev

COPY server.js ./

EXPOSE 4000

CMD ["node", "server.js"]
