#!/bin/bash
# NAMA Supply Training Platform - Startup Script

echo "🚀 Starting NAMA Supply Training & Certification Platform..."
echo ""

# Start backend
echo "📡 Starting FastAPI Backend on http://localhost:8000 ..."
cd "$(dirname "$0")/backend"
if [ ! -d "venv" ]; then
    echo "⚙️  Creating Python virtual environment..."
    python3 -m venv venv
    venv/bin/pip install -r requirements.txt
    venv/bin/pip install "bcrypt==4.0.1"
fi

# Seed database if it doesn't exist
if [ ! -f "nama_training.db" ]; then
    echo "🌱 Seeding database..."
    venv/bin/python3 seed_data.py
fi

venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
echo "✅ Backend running (PID: $BACKEND_PID)"

# Start frontend
echo ""
echo "🌐 Starting Next.js Frontend on http://localhost:3000 ..."
cd "$(dirname "$0")/frontend"
if [ ! -d "node_modules" ]; then
    echo "⚙️  Installing frontend dependencies..."
    npm install
fi

npm run dev &
FRONTEND_PID=$!
echo "✅ Frontend running (PID: $FRONTEND_PID)"

echo ""
echo "======================================================"
echo "  ⚡ NAMA Supply Training Platform is Ready!"
echo "======================================================"
echo "  🌐 Frontend:  http://localhost:3000"
echo "  📡 Backend:   http://localhost:8000"
echo "  📚 API Docs:  http://localhost:8000/api/docs"
echo ""
echo "  👤 Admin: admin@namasupply.om"
echo "  🔑 Pass:  Admin@1234"
echo "======================================================"
echo ""
echo "Press Ctrl+C to stop all services."

# Wait and cleanup on exit
trap "echo ''; echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit 0" INT TERM
wait
