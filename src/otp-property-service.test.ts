import test from "node:test";
import assert from "node:assert/strict";
import { createPropertyExample, phoneLoginRequest } from "./otp-property-service.ts";

test("the domain entry point keeps a maintenance request tied to its tenant and property", () => {
  const example = createPropertyExample();
  assert.equal(example.maintenance.tenantId, example.document.tenantId);
  assert.equal(example.maintenance.propertyId, example.reminder.propertyId);
  assert.equal(example.maintenance.priority, "routine");
});

test("the request boundary accepts an international phone and applies login defaults", () => {
  assert.deepEqual(phoneLoginRequest.parse({ phone: "+14155550123" }), {
    phone: "+14155550123",
    purpose: "login",
    locale: "en-US"
  });
});

test("the request boundary enforces the published purpose and field contract", () => {
  assert.equal(phoneLoginRequest.parse({ phone: "+14155550123", purpose: "verify" }).purpose, "verify");
  assert.throws(() => phoneLoginRequest.parse({ phone: "+14155550123", purpose: "reset" }));
  assert.throws(() => phoneLoginRequest.parse({ phone: "+14155550123", unexpected: true }));
});
