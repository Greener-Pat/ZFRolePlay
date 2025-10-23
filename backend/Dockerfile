FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# 暴露端口
EXPOSE 3001
# 使用环境变量管理密钥
ENV NODE_ENV=production
CMD ["node", "server.js"]
