#!/bin/bash

echo "Starting Crypto Tracker Application..."
echo

echo "Starting Backend Server..."
cd backend
npm run dev &
BACKEND_PID=$!

cd ..
sleep 3

echo "Starting Frontend Server..."
ng serve &
FRONTEND_PID=$!

echo
echo "Both servers are starting..."
echo "Backend: http://localhost:3000"
echo "Frontend: http://localhost:4200"
echo

# Function to cleanup background processes
cleanup() {
    echo "Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    exit
}

# Trap ctrl-c and call cleanup
trap cleanup INT

echo "Press Ctrl+C to stop both servers"
wait
