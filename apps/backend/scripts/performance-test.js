// Simple performance check: create 100k vouchers and export CSV via direct function calls is not possible here.
// Instead,  curl commands to run manually after starting the server.
console.log(`
Performance test instructions:
1) Install deps: npm install
2) Start dev server: npm run dev
3) Create a campaign:
   curl -s -X POST http://localhost:3000/campaigns -H 'Content-Type: application/json' -d '{"name":"Christmas Campaign","prefix":"DISCOUNT","validFrom":"2025-12-01","validTo":"2025-12-25"}'
4) Note the returned id (CID). Generate 100000 vouchers (this may take a few seconds):
   time curl -s -X POST http://localhost:3000/campaigns/CID/vouchers/batch -H 'Content-Type: application/json' -d '{"count":100000, "discount_type":"percentage", "discount_value":5.00, "usage_limit":1}'
5) Download CSV:
   time curl -s http://localhost:3000/campaigns/CID/vouchers.csv -o vouchers.csv
6) Optional: list vouchers with pagination:
   curl -s 'http://localhost:3000/campaigns/CID/vouchers?page=1&pageSize=1000' | jq '.total'
`);
