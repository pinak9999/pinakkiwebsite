// src/lib/shiprocket.ts
// Shiprocket API helper logic for domestic Indian orders

interface ShiprocketTokenResponse {
  token: string;
}

let cachedToken: string | null = null;
let tokenExpiry: number | null = null;

// Authenticate and fetch OAuth token from Shiprocket
async function getShiprocketToken(): Promise<string> {
  // Check if token exists in environment or cached
  if (process.env.SHIPROCKET_TOKEN) {
    return process.env.SHIPROCKET_TOKEN;
  }

  const now = Date.now();
  if (cachedToken && tokenExpiry && now < tokenExpiry) {
    return cachedToken;
  }

  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;

  if (!email || !password) {
    throw new Error("Shiprocket credentials are not configured in environment variables.");
  }

  try {
    const res = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Shiprocket authorization failed: ${errText}`);
    }

    const data = (await res.json()) as ShiprocketTokenResponse;
    cachedToken = data.token;
    // Shiprocket tokens are valid for up to 10 days; we cache for 9 days safely
    tokenExpiry = now + 9 * 24 * 60 * 60 * 1000;
    return cachedToken;
  } catch (err: any) {
    console.error("Shiprocket authentication error:", err);
    throw new Error(`Shiprocket auth failed: ${err.message}`);
  }
}

// Check domestic serviceability for pincodes
export async function checkPincodeServiceability(
  deliveryPincode: string,
  pickupPincode = "401209", // Nallasopara, Maharashtra shop pincode
  weightKg = 0.5
) {
  const token = await getShiprocketToken();
  const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickupPincode}&delivery_postcode=${deliveryPincode}&cod=0&weight=${weightKg}`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Shiprocket serviceability query failed: ${errText}`);
    }

    return await res.json();
  } catch (err: any) {
    console.error("Error checking Shiprocket serviceability:", err);
    throw new Error(`Shipping check failed: ${err.message}`);
  }
}

// Generate a new shipment order draft in Shiprocket system
export async function createShiprocketOrder(params: {
  orderId: string;
  orderDate: string; // YYYY-MM-DD HH:MM
  pickupLocation?: string; // "Nallasopara Store"
  billingCustomerName: string;
  billingLastName: string;
  billingAddress: string;
  billingAddress2?: string;
  billingCity: string;
  billingPincode: string;
  billingState: string;
  billingCountry: string;
  billingEmail: string;
  billingPhone: string;
  orderItems: Array<{
    name: string;
    sku: string;
    units: number;
    selling_price: number;
  }>;
  subtotal: number;
  weightKg: number;
}) {
  const token = await getShiprocketToken();

  const payload = {
    order_id: params.orderId,
    order_date: params.orderDate,
    pickup_location: params.pickupLocation || "Nallasopara Store",
    billing_customer_name: params.billingCustomerName,
    billing_last_name: params.billingLastName,
    billing_address: params.billingAddress,
    billing_address_2: params.billingAddress2 || "",
    billing_city: params.billingCity,
    billing_pincode: params.billingPincode,
    billing_state: params.billingState,
    billing_country: params.billingCountry,
    billing_email: params.billingEmail,
    billing_phone: params.billingPhone,
    shipping_is_billing: true,
    order_items: params.orderItems,
    payment_method: "Prepaid",
    sub_total: params.subtotal,
    length: 10, // Default shipping box dimensions for premium fashion items
    width: 10,
    height: 5,
    weight: params.weightKg || 0.5,
  };

  try {
    const res = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Shiprocket order registration failed: ${errText}`);
    }

    return await res.json();
  } catch (err: any) {
    console.error("Error creating Shiprocket order:", err);
    throw new Error(`Domestic shipping registration failed: ${err.message}`);
  }
}
