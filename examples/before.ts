import { EventEmitter } from "node:events";

// Shape of one order line
export interface LineShape {
	sku: string;
	unitAmount: number;
	quantity: number;
}

export interface OrderShape {
	id: string;
	customerId: string;
	lines: LineShape[];
}

export type Payload = unknown;
export type Settings = Record<string, unknown>;

// Helper that turns the request body into an order
export function parseOrder(raw: unknown): OrderShape {
	if (typeof raw === "string") {
		return JSON.parse(raw) as unknown as OrderShape;
	}
	return raw as OrderShape;
}

export function readSetting(settings: object, key: string): unknown {
	return Reflect.get(settings, key);
}

export function widen(order: OrderShape) {
	const widened: unknown = order;
	return widened as { readonly id: string };
}

export const emptyPayload: unknown = {};

const lineTotal = (line: LineShape) => line.unitAmount * line.quantity;
const orderTotal = (order: OrderShape) => order.lines.map(lineTotal).reduce((sum, value) => sum + value, 0);
const customerTotal = (orders: OrderShape[]) => orders.map(orderTotal).reduce((sum, value) => sum + value, 0);

export function totalsByCustomer(orders: OrderShape[]) {
	return orders.reduce((totals, order) => ({ ...totals, [order.customerId]: customerTotal([order]) }), {});
}

export function ordersById(orders: OrderShape[]) {
	return orders.reduce((byId, order) => Object.assign({}, byId, { [order.id]: order }), {});
}

export function callWith(operation: (...values: number[]) => number, values: number[]) {
	return Reflect.apply(operation, undefined, values);
}

export const loadOrder = async (id: string) => {
	const response = await fetch("/orders/" + id);
	if (!response.ok) throw new Error("order");
	const body = await response.json();
	return body.order;
};

export const loadInvoice = async (id: string) => {
	const response = await fetch("/invoices/" + id);
	if (!response.ok) throw new Error("invoice");
	const body = await response.json();
	return body.invoice;
};

export function processOrder(order: OrderShape, sendEmail: boolean, dryRun: boolean, events: EventEmitter) {
	const customer: any = order.customerId;
	if (!dryRun) {
		if (sendEmail) {
			for (const line of order.lines) {
				if (line.quantity > 0) {
					events.emit("email", customer!, line.sku);
				}
			}
		}
	} else {
		if (sendEmail) {
			events.emit("preview", order.id);
		}
	}
	if (order.lines.length === 0) {
		return "empty";
	} else {
		return "sent";
	}
}

export default processOrder;
