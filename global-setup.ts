import axios from 'axios';

async function globalSetup() {
  console.log('🔍 Verifying servers are running...');

  // Check backend
  try {
    await axios.get('http://localhost:5000/api/health', { timeout: 5000 });
    console.log('✅ Backend server is running (http://localhost:5000)');
  } catch (error) {
    throw new Error('❌ Backend server is not running. Start it with: cd backend && python api.py');
  }

  // Check frontend
  try {
    await axios.get('http://localhost:5173/', { timeout: 5000 });
    console.log('✅ Frontend server is running (http://localhost:5173)');
  } catch (error) {
    throw new Error('❌ Frontend server is not running. Start it with: cd frontend && npm run dev');
  }

  console.log('✅ All servers ready for testing');
}

export default globalSetup;
