# stage 1: build
FROM node:20-bullseye as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# stage 2: serve with nginx
FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# 可根据需要替换 nginx 配置
EXPOSE 80
CMD ["nginx","-g","daemon off;"]
