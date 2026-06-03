async function run() {
  const loginRes = await fetch('https://localhost:7170/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@assetflow.com', password: 'admin' })
  });
  const loginData = await loginRes.json();
  console.log("Token:", loginData.token);

  const assRes = await fetch('https://localhost:7170/api/assignments', {
    headers: { 'Authorization': `Bearer ${loginData.token}` }
  });
  const assData = await assRes.json();
  console.log("Assignments:", JSON.stringify(assData, null, 2));
}

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
run().catch(console.error);
