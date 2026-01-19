const http = require('http');
const fs = require('fs');

const data = JSON.stringify({
    email: 'test' + Date.now() + '@example.com',
    password: 'password123',
    full_name: 'Test User'
});

const options = {
    hostname: 'localhost',
    post: 3000,
    path: '/auth/register',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

// Fix port property name
options.port = 3000;

console.log('Sending request...');

const req = http.request(options, (res) => {
    let body = '';
    res.setEncoding('utf8');
    res.on('data', (chunk) => { body += chunk; });
    res.on('end', () => {
        const output = `STATUS: ${res.statusCode}\nBODY: ${body}`;
        console.log(output);
        fs.writeFileSync('register_response.txt', output);
    });
});

req.on('error', (e) => {
    const output = `ERROR: ${e.message}`;
    console.log(output);
    fs.writeFileSync('register_response.txt', output);
});

req.write(data);
req.end();
