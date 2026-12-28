ARG NODE_IMAGE
FROM ${NODE_IMAGE}
WORKDIR /srv
COPY runtime/package.json runtime/package-lock.json ./
RUN npm ci --ignore-scripts --omit=dev --no-audit --no-fund
COPY durable-broker.mjs durable-app-rp.mjs pilot-rp-http.mjs pilot-rp-runtime.mjs ./
RUN mkdir -p /data && chown node:node /data && chmod 0700 /data
USER node
VOLUME ["/data"]
EXPOSE 3081
CMD ["node","pilot-rp-runtime.mjs"]
