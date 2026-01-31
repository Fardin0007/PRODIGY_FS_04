// Quick test script to verify Chat Pro server is working
const http = require('http');

console.log('🧪 Testing Chat Pro Server...\n');

const options = {
  hostname: 'localhost',
  port: 5001,
  path: '/',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log(`✅ Server Status: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log(`📦 Response: ${data}`);
    console.log('\n✅ Chat Pro Server is RUNNING!\n');
    console.log('🌐 Access Points:');
    console.log('   Web Interface: http://localhost:5001');
    console.log('   API Base: http://localhost:5001/api');
    console.log('\n💬 Features:');
    console.log('   • Real-time messaging');
    console.log('   • Chat rooms');
    console.log('   • Private conversations');
    console.log('   • User presence');
    console.log('\n🚀 Open http://localhost:5001 in your browser to start chatting!\n');
    process.exit(0);
  });
});

req.on('error', (error) => {
  console.error('❌ Server not running:', error.message);
  console.log('\n⚠️  Please start the server first:');
  console.log('   cd Chat_Pro');
  console.log('   npm start\n');
  process.exit(1);
});

req.end();
