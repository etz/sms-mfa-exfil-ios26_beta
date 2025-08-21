FROM node:16-alpine

# Create app directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Expose the port the app runs on
EXPOSE 3000

# Create a volume for persistent logs
VOLUME ["/app/logs"]

# Command to run the application
CMD ["node", "src/server.js"]