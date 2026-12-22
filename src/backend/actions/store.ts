"use server";

import { z } from "zod";
import { mongo, newId, type OrderDoc } from "@/backend/db/mongo";
import { brand } from "@/lib/config";
import { buildOrderMessage, orderTotal, whatsappUrl, type OrderLine } from "@/lib/whatsapp";

const schema = z.object({
  customerName: z.string().trim().min(2, "Please enter your name").max(80),
  phone: z
    .string()
    .trim()
    .transform((p) => p.replace(/[\s-]/g, "").replace(/^(\+?91)(?=\d{10}$)/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number")),
  address: z.string().trim().min(10, "Please enter your full delivery address").max(400),
  note: z.string().trim().max(300).optional().default(""),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        size: z.number().int(),
        colour: z.string().max(40),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, "Your bag is empty")
    .max(30),
});

export type OrderInput = z.input<typeof schema>;
export type OrderResult = { ok: true; number: number; whatsappUrl: string; message: string } | { ok: false; error: string; fields?: Record<string, string> };

export async function createOrder(input: OrderInput): Promise<OrderResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Please check the highlighted fields", fields };
  }
  const { items, ...customer } = parsed.data;

  let placed: Awaited<ReturnType<typeof placeOrder>>;
  try {
    placed = await placeOrder(items, customer);
  } catch (e) {
    // a DB outage must not throw: the client would land on the error page and lose the filled-in form
    console.error("[order] could not save order:", (e as Error).message);
    return { ok: false, error: "We couldn't place your order just now. Please try again in a moment, or message us on WhatsApp." };
  }
  if ("error" in placed) return { ok: false, error: placed.error };
  const { lines, order } = placed;

  const message = buildOrderMessage({ orderNumber: order.number, lines, ...customer });
  return { ok: true, number: order.number, message, whatsappUrl: whatsappUrl(brand.whatsapp, message) };
}

type Parsed = z.output<typeof schema>;

type Line = OrderLine & { productId: string };

async function placeOrder(items: Parsed["items"], customer: Omit<Parsed, "items">): Promise<{ error: string } | { lines: Line[]; order: OrderDoc }> {
  // Prices, sizes and stock come from the database, never from the browser.
  const c = await mongo();
  const products = (await c.products.find({ _id: { $in: items.map((i) => i.productId) }, active: true }).toArray()).map(({ _id, ...p }) => ({ id: _id, ...p }));
  const lines: Line[] = [];
  for (const item of items) {
    const p = products.find((x) => x.id === item.productId);
    if (!p) return { error: "An item in your bag is no longer available. Please remove it and try again." };
    if (!p.sizes.includes(item.size)) return { error: `Size ${item.size} is not available for ${p.name}.` };
    const colour = p.colours.length ? item.colour : "Standard";
    if (p.colours.length && !p.colours.includes(colour)) return { error: `${colour} is not available for ${p.name}.` };
    const qtyOfProduct = items.filter((i) => i.productId === p.id).reduce((n, i) => n + i.quantity, 0);
    if (qtyOfProduct > p.stock) return { error: `Only ${p.stock} of ${p.name} in stock.` };
    lines.push({ productId: p.id, name: p.name, code: p.code, size: item.size, colour, quantity: item.quantity, unitPrice: p.price });
  }

  // atomic, gap-free-enough sequence for human-friendly order numbers (#1, #2, …)
  const counter = await c.counters.findOneAndUpdate({ _id: "orderNumber" }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
  const order: OrderDoc = {
    _id: newId(),
    number: counter!.seq,
    ...customer,
    total: orderTotal(lines),
    status: "PENDING",
    items: lines.map((l) => ({ id: newId(), ...l })),
    createdAt: new Date(),
  };
  await c.orders.insertOne(order);

  return { lines, order };
}
