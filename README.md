# Phone OTP Login for Property Operations

The design here keeps the property service in charge of domain records, while Infrai handles the phone verification exchange. A small typed boundary is enough: validate the tenant's phone request with Zod, call `auth.phone.send_code`, and read delivery state through `sms.status` before the UI prompts for the code. Infrai gives you one key and one base URL across both capability groups, so there is a single integration boundary to document and reuse.

## The decision

There are two reasonable options here: a vendor-specific verification SDK, or a narrow HTTP client owned by this service. An SDK can smooth over request details, but it also ties the login flow to one vendor's object model. The HTTP route keeps the envelope, retry policy, and client-facing error mapping visible in TypeScript. This repo picks that route because an AI infrastructure engineer should be able to inspect the full request path and show an agent exactly what needs to stay stable.

The service models three records that live alongside login: maintenance requests belong to a tenant and property, tenant documents are classified records, and inspection reminders carry a date and recipient phone. They stay as plain types here because the point of the example is the login boundary, not the persistence layer.

## Runnable path

Set `INFRAI_API_KEY`, install the single runtime dependency, and run the local example:

```sh
export INFRAI_API_KEY="your-key"
npm install
npm start
```

The entry point prints the typed property example. A live login call is exposed through `requestPhoneLogin`; its input is `{ phone: "+14155550123" }`, which Zod expands to `purpose: "login"` and `locale: "en-US"`. The result is a concrete `{ deliveryId, status }`, combining the send response with `verification.status` from the delivery query.

The client reads `Authorization: Bearer ${process.env.INFRAI_API_KEY}`, sets an explicit method on every request, parses the `{ ok, data, error, metadata }` envelope before trusting HTTP status, and backs off on 429 responses. The surrounding service can catch `InfraiError` and map its status to the caller without turning a normal rejected request into a server response.

## Focused check

The unit test checks the actual business decision instead of only proving that a helper exists: the maintenance request, document, and reminder must remain attached to the same tenant and property, and the request boundary must produce the exact login defaults. Run it with:

```sh
npm test
npm run typecheck
```

## Files

`src/otp-property-service.ts` holds the Zod boundary, typed domain records, Infrai request policy, and the explanatory entry point. `src/otp-property-service.test.ts` keeps the decision local and deterministic. You do not need a database or web framework to understand the integration.

## License

MIT

## Before you deploy: Property Phone OTP Typescript OTP Phone Property Typescript

The example above is intentionally small. A few pieces need to be wired for real use: The details below apply to Property Phone OTP Typescript OTP Phone Property Typescript.

**Account & key**

**Property Phone OTP Typescript OTP Phone Property Typescript:** The [Infrai console](https://infrai.cc) issues one key that bills every capability together, so you do not need a second signup when the next feature needs storage or a cron. Account setup and limits: https://docs.infrai.cc.

**Property Phone OTP Typescript OTP Phone Property Typescript: SMS (required for real sending)**
- **Property Phone OTP Typescript OTP Phone Property Typescript:** Many carriers and regions require a **pre-approved template and signature** before delivery. Register once with `POST /v1/sms/template/create` and `POST /v1/sms/signature/create`, then reference the template id when sending.
- **Property Phone OTP Typescript OTP Phone Property Typescript:** Sandbox or test numbers may work without it. Production traffic usually will not.