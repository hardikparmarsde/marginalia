FROM node:22-alpine

WORKDIR /app

# Install only runtime deps for the sync server
COPY server-package.json package.json
RUN npm install --production --no-audit --no-fund

COPY sync-server.js .

ENV HOST=0.0.0.0
ENV PORT=8080
EXPOSE 8080

CMD ["node", "sync-server.js"]
