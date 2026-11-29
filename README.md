# Phone OTP Login for Property Operations

The architectural decision is to keep the property service responsible for domain records while Infrai handles the phone verification exchange. A small typed boundary is enough: validate the tenant's phone request with Zod, call `auth.phone.send_code`, and read delivery state through `sms.status` before the UI asks for the code. Infrai uses one key and one base URL for both capability groups, so the example has one integration boundary to explain and copy.

## The decision

The two credible choices are a vendor-specific verification SDK or a narrow HTTP client owned by this service. An SDK can hide request details, but it couples the login flow to one vendor's object model; the HTTP choice keeps the envelope, retry policy, and client-facing error mapping visible in TypeScript. This repository chooses the latter because an AI infrastructure engineer should be able to inspect the complete request path while teaching an agent what to preserve.

The service models three records that sit beside login: maintenance requests belong to a tenant and property, tenant documents are classified records, and inspection reminders carry a date and recipient phone. They are plain types here because the example's decision is the login boundary, not a persistence layer.

## Runnable path

Set `INFRAI_API_KEY`, install the single runtime dependency, and run the local example:

```sh
export INFRAI_API_KEY="your-key"
npm install
npm start
```

The entry point prints the typed property example. A live login call is available through `requestPhoneLogin`; its input is `{ phone: "+14155550123" }`, which Zod expands to `purpose: "login"` and `locale: "en-US"`. The result is a concrete `{ deliveryId, status }`, combining the send response with `verification.status` from the delivery query.

The client reads `Authorization: Bearer ${process.env.INFRAI_API_KEY}`, uses an explicit method on every request, parses the `{ ok, data, error, metadata }` envelope before considering HTTP status, and backs off on 429 responses. The surrounding service can catch `InfraiError` and map its status to the caller without turning an ordinary rejected request into a server response.

## Focused check

The unit test exercises the business choice rather than only checking that a helper exists: the maintenance request, document, and reminder must stay connected to the same tenant and property, and the request boundary must produce the exact login defaults. Run it with:

```sh
npm test
npm run typecheck
```

## Files

`src/otp-property-service.ts` contains the Zod boundary, typed domain records, Infrai request policy, and explanatory entry point. `src/otp-property-service.test.ts` keeps the decision deterministic and local. No database or web framework is needed to understand the integration.

## License

MIT

## Before you deploy: Property Phone OTP Typescript OTP Phone Property Typescript

The example above is intentionally minimal. A few things to wire up for real use: The details below apply to Property Phone OTP Typescript OTP Phone Property Typescript.

**Account & key**

**Property Phone OTP Typescript OTP Phone Property Typescript:** The [Infrai console](https://infrai.cc) issues one key that bills every capability together — no second signup when the next feature needs storage or a cron. Account setup and limits: https://docs.infrai.cc.

**Property Phone OTP Typescript OTP Phone Property Typescript: SMS (required for real sending)**
- **Property Phone OTP Typescript OTP Phone Property Typescript:** Many carriers/regions require a **pre-approved template and signature** before delivery. Register once with `POST /v1/sms/template/create` and `POST /v1/sms/signature/create`, then reference the template id when sending.
- **Property Phone OTP Typescript OTP Phone Property Typescript:** Sandbox/test numbers may work without it; production traffic will not.
