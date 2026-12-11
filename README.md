# AquaResilience USSD – Uganda farmer demo

A small, dependency-free Node.js USSD callback that can be tested locally and deployed as a Vercel function. It follows the AquaResilience demo's water-preparedness theme and adds a **simulated** region/crop/water-access decision flow.

## Important scope

The supplied AquaResilience repository is currently a static front-end demo. Its README says it makes no network requests and uses illustrative figures. This USSD add-on therefore does **not** claim to read live weather, rainfall, water-point, or crop data from that website.

The regional rainfall values and recommendations in `ussd.js` are synthetic demo inputs. Replace `REGIONS` with a trusted weather/seasonal forecast service and validate crop rules with Uganda's agricultural extension specialists before real farmer deployment. Do not present this prototype as an authoritative planting forecast.

## Menu flow

1. Farmer dials the Africa's Talking USSD code.
2. Selects crop planting or water preparedness.
3. For planting: selects region (Central/Eastern/Northern/Western), crop, and water access.
4. Receives a short water-risk assessment and practical next step.

Supported demo crops: maize, beans, cassava, sorghum, groundnuts, rice.

## Run locally

Requires Node.js 18 or newer. No npm packages are required.

```bash
npm start
```

The callback runs at `http://localhost:3000/ussd`.

In another terminal, run the interactive phone-like simulation:

```bash
npm run simulate
```

Run tests:

```bash
npm test
```

## Test the callback with curl

First menu:

```bash
curl -X POST http://localhost:3000/ussd \
  -H "Content-Type: application/x-www-form-urlencoded" \
  --data-urlencode "sessionId=demo-001" \
  --data-urlencode "serviceCode=*384*12345#" \
  --data-urlencode "phoneNumber=+256700000000" \
  --data-urlencode "text="
```

Select crop planting:

```bash
curl -X POST http://localhost:3000/ussd \
  --data-urlencode "sessionId=demo-001" \
  --data-urlencode "serviceCode=*384*12345#" \
  --data-urlencode "phoneNumber=+256700000000" \
  --data-urlencode "text=1"
```

Simulate a complete path (Central → Maize → reliable water):

```bash
curl -X POST http://localhost:3000/ussd \
  --data-urlencode "sessionId=demo-001" \
  --data-urlencode "serviceCode=*384*12345#" \
  --data-urlencode "phoneNumber=+256700000000" \
  --data-urlencode "text=1*1*1*1"
```

Africa's Talking sends the full selection history in `text`, separated by `*`. The handler is stateless and calculates the next screen from that history.

## Deploy as a Vercel function

This repository includes `api/ussd.js` and `vercel.json`. Add these files plus `ussd.js` to the AquaResilience project, commit, and deploy. The callback URL will be:

`https://YOUR-VERCEL-DOMAIN.vercel.app/api/ussd`

The static demo can remain as-is; the API route is an additional serverless endpoint. If Vercel does not detect the Node function automatically in your project configuration, deploy this folder as its own Vercel project.

## Connect Africa's Talking

1. Sign in to the Africa's Talking dashboard and open the Sandbox (for testing) or your approved live USSD product.
2. Create/configure a USSD channel/service code.
3. Set its callback URL to `https://YOUR-VERCEL-DOMAIN.vercel.app/api/ussd`.
4. Launch the Africa's Talking USSD simulator and dial the sandbox code.
5. Test all menu paths, invalid choices, and network/session timeouts before a pilot.

For a local server, expose `http://localhost:3000/ussd` through a secure HTTPS tunnel and use that public URL as the callback. Do not expose an unauthenticated local development server as a production endpoint.

## Africa's Talking notes

- This is an inbound USSD callback; it does not need an Africa's Talking API key to receive menu requests.
- The callback must accept `POST` form data and return plain text.
- `CON` keeps the session open; `END` closes it.
- A real shortcode, live traffic, and any applicable fees require Africa's Talking account/product approval.
- Add callback authentication or source verification, rate limiting, monitoring, and privacy-safe logging before production.
- Keep each menu short to fit basic phones and network USSD limits.

## Next integration step

Replace the synthetic `REGIONS` seasonal values in `ussd.js` with a server-side adapter that reads the same verified water-readiness data used by the AquaResilience platform, plus a trusted Uganda rainfall forecast source. The existing static demo itself currently has no backend API to call.
