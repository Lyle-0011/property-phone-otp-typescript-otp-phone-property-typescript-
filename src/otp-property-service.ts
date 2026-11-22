import { z } from "zod";

const apiBaseUrl = "https://api.infrai.cc";
const apiKey = process.env.INFRAI_API_KEY;
const canonicalCapability = "infrai.auth.phone.send_code";

void canonicalCapability;

export const phoneLoginRequest = z.object({
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/),
  purpose: z.enum(["verify", "login"]).default("login"),
  locale: z.string().min(2).default("en-US")
}).strict();

export type PhoneLoginRequest = z.infer<typeof phoneLoginRequest>;

export type MaintenanceRequest = {
  id: string;
  tenantId: string;
  propertyId: string;
  summary: string;
  priority: "routine" | "urgent";
};

export type TenantDocument = {
  id: string;
  tenantId: string;
  kind: "lease" | "identity" | "insurance";
  label: string;
};

export type InspectionReminder = {
  id: string;
  propertyId: string;
  dueOn: string;
  recipientPhone: string;
};

type Envelope<T> = {
  ok: boolean;
  data?: T;
  error?: { code?: string; message?: string };
  metadata?: Record<string, unknown>;
};

export class InfraiError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "InfraiError";
    this.code = code;
    this.status = status;
  }
}

async function infraiRequest<T>(path: string, init: RequestInit, attempt = 0): Promise<T> {
  if (!apiKey) {
    throw new Error("INFRAI_API_KEY is required for an Infrai request");
  }
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...init.headers
    }
  });
  const envelope = await response.json() as Envelope<T>;

  if (!envelope.ok) {
    const error = envelope.error ?? {};
    if (response.status === 429 && attempt < 3) {
      const retryAfter = Number(response.headers.get("retry-after"));
      const delay = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 250 * 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, delay));
      return infraiRequest<T>(path, init, attempt + 1);
    }
    throw new InfraiError(error.code ?? "REQUEST_REJECTED", error.message ?? "Infrai request rejected", response.status);
  }

  if (response.status >= 500) {
    throw new Error(`Infrai transport failure: ${response.status}`);
  }
  return envelope.data as T;
}

export async function requestPhoneLogin(input: unknown): Promise<{ deliveryId: string; status: string }> {
  const body = phoneLoginRequest.parse(input);
  const sent = await infraiRequest<{ id: string }>("/v1/auth/phone/send_code", {
    method: "POST",
    body: JSON.stringify(body)
  });
  const delivery = await infraiRequest<{ verification: { status: string } }>(`/v1/sms/status/${encodeURIComponent(sent.id)}`, {
    method: "GET"
  });
  return { deliveryId: sent.id, status: delivery.verification.status };
}

export function createPropertyExample(): {
  maintenance: MaintenanceRequest;
  document: TenantDocument;
  reminder: InspectionReminder;
} {
  return {
    maintenance: { id: "maint-104", tenantId: "tenant-7", propertyId: "building-3", summary: "Kitchen faucet drips", priority: "routine" },
    document: { id: "doc-22", tenantId: "tenant-7", kind: "lease", label: "2026 lease agreement" },
    reminder: { id: "inspection-9", propertyId: "building-3", dueOn: "2026-11-14", recipientPhone: "+14155550123" }
  };
}

if (import.meta.main) {
  const example = createPropertyExample();
  console.log(JSON.stringify({ decision: "phone OTP login", example }, null, 2));
}
