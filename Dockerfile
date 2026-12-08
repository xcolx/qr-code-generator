# Compiles Project Nayuki's TypeScript library to the qrcodegen.js the page
# loads. The rest of the page is plain HTML, CSS and JavaScript.
FROM node:24-alpine AS build
RUN npm install --global typescript@7.0.2
WORKDIR /build
COPY src/qrcodegen.ts .
RUN tsc --target es2020 --strict qrcodegen.ts

FROM nginx:1.30.8-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY src/index.html src/app.js src/style.css src/favicon.svg /usr/share/nginx/html/
COPY --from=build /build/qrcodegen.js /usr/share/nginx/html/
# nginx's own user, so the container never runs as root. Port 8080, since a
# non-root process can't bind 80.
USER 101:101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
