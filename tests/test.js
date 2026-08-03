import assert from "assert";

async function runTest() {
  const url = "http://localhost:3000/api/ai-tutor";
  const payload = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "hello" }),
  };

  for (let i = 1; i <= 20; i++) {
    const res = await fetch(url, payload);
    assert(res.status === 500, `Expected 500 (dummy key) but got ${res.status}`);
  }

  const rateLimitedRes = await fetch(url, payload);
  assert(rateLimitedRes.status === 429, `Expected 429 Too Many Requests but got ${rateLimitedRes.status}`);

  console.log("Rate limiting test passed!");
}

runTest().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});
