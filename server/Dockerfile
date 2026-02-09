# Base Image: Official Ollama (contains the LLM engine)
FROM ollama/ollama:latest

# Install Node.js and curl (Ollama image is usually minimal)
RUN apt-get update && apt-get install -y nodejs npm curl

WORKDIR /app

# Copy Package Files
COPY package.json package-lock.json ./

# Install Node Dependencies
RUN npm ci --only=production

# Copy Source Code and Public Assets (Frontend)
COPY server.js ./
COPY public ./public
COPY entrypoint.sh ./

# Make entrypoint executable
RUN chmod +x entrypoint.sh

# Environment
ENV PORT=3000
ENV OLLAMA_URL=http://localhost:11434

# Expose App Port
EXPOSE 3000

# Start via Entrypoint
ENTRYPOINT ["./entrypoint.sh"]
