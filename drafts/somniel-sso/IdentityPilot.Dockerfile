# Supply NODE_IMAGE as an independently verified immutable node:22 image digest.
ARG NODE_IMAGE
FROM ${NODE_IMAGE}
WORKDIR /srv
COPY runtime/package.json runtime/package-lock.json ./
RUN npm ci --ignore-scripts --omit=dev --no-audit --no-fund
COPY durable-broker.mjs broker-http-service.mjs supabase-direct-identity-adapter.mjs provider-session-authority.mjs private-owner-liveness-http.mjs private-owner-consent-client.mjs private-mtls-fetch.mjs identity-pilot-runtime.mjs ./
RUN mkdir -p /data && chown node:node /data && chmod 0700 /data
USER node
VOLUME ["/data"]
EXPOSE 3080
CMD ["node","identity-pilot-runtime.mjs"]
