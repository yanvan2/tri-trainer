async function test() {
    console.log("Testing AI Coach Endpoint...");
    try {
        const res = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: "Hello Coach, running a connection test.", context: {} })
        });

        console.log("Status:", res.status);
        const text = await res.text();
        console.log("Response:", text);

    } catch (e) {
        console.error("Connection Failed:", e.message);
    }
}

test();
