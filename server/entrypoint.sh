#!/bin/bash

# Start Ollama in the background
echo "Starting Ollama..."
ollama serve &

# Start Node.js IMMEDIATELY so Fly.io sees port 3000 open (Health Check)
echo "Starting Tri-Trainer Backend..."
node server.js &
NODE_PID=$!

# Wait for Ollama to be ready
echo "Waiting for Ollama to start..."
while ! curl -s http://localhost:11434/api/tags > /dev/null; do
    sleep 1
done
echo "Ollama is ready!"

# Check if LLAMA3.2:1B model exists, if not pull it (Faster/Smaller)
echo "Checking for llama3.2:1b model..."
if ! ollama list | grep -q "llama3.2:1b"; then
    echo "Model llama3.2:1b not found. Pulling... (This should be faster)"
    ollama pull llama3.2:1b
fi

# Wait for Node process (Keep container alive)
wait $NODE_PID
