FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Upload folders must exist and be writable by the non-root user
RUN mkdir -p public/uploads/products public/uploads/sellerProfiles public/uploads/customerProfiles \
  && chown -R node:node public

USER node
EXPOSE 3002
CMD ["node", "server.js"]
