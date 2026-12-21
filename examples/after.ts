import type { EventEmitter } from "node:events";

export interface Line {
	readonly sku: string;
	readonly unitAmount: number;
	readonly quantity: number;
}

export interface Order {
	readonly id: string;
	readonly customerId: string;
	readonly lines: ReadonlyArray<Line>;
}

export interface Settings {
	readonly currency: string;
	readonly region: string;
}

export const readSetting = (settings: Settings, key: keyof Settings): string => settings[key];

export const orderTotal = (order: Order): number =>
	order.lines.reduce((sum, line) => sum + line.unitAmount * line.quantity, 0);

export const totalsByCustomer = (orders: ReadonlyArray<Order>): Map<string, number> => {
	const totals = new Map<string, number>();
	for (const order of orders) {
		totals.set(order.customerId, (totals.get(order.customerId) ?? 0) + orderTotal(order));
	}
	return totals;
};

export const ordersById = (orders: ReadonlyArray<Order>): Map<string, Order> =>
	new Map(orders.map((order) => [order.id, order]));

export const fetchRecord = async (path: string): Promise<Response> => {
	const response = await fetch(path);
	if (!response.ok) throw new Error(`Request to ${path} failed with ${response.status}.`);
	return response;
};

export type Delivery = "email" | "preview";

export const emailOrder = (order: Order, events: EventEmitter): void => {
	for (const line of order.lines.filter((candidate) => candidate.quantity > 0)) {
		events.emit("email", order.customerId, line.sku);
	}
};

export const deliverOrder = (order: Order, delivery: Delivery, events: EventEmitter): string => {
	if (order.lines.length === 0) return "empty";
	if (delivery === "preview") events.emit("preview", order.id);
	if (delivery === "email") emailOrder(order, events);
	return "sent";
};
