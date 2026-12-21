import type { ESTree } from "@oxlint/plugins";

const isNode = (value: unknown): value is ESTree.Node =>
  typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";

/**
 * The direct child nodes of an ESTree node, in object key order. Type annotations, decorators
 * and type parameters are children too; the `parent` back-reference is skipped.
 */
export const children = (node: ESTree.Node): ReadonlyArray<ESTree.Node> => {
  const found: Array<ESTree.Node> = [];

  const fields: ReadonlyArray<readonly [string, unknown]> = Object.entries(node);
  for (const [key, value] of fields) {
    if (key === "parent") continue;
    const entries: ReadonlyArray<unknown> = Array.isArray(value) ? value : [value];
    for (const entry of entries) {
      if (isNode(entry)) found.push(entry);
    }
  }

  return found;
};

export const FUNCTIONS = new Set([
  "FunctionDeclaration",
  "FunctionExpression",
  "ArrowFunctionExpression",
]);

/**
 * Names a function for a diagnostic. `record` must run on every VariableDeclarator so a const
 * bound arrow gets its binding name; `of` falls back to "the body of <binding>" for callbacks
 * and to "this function" when nothing names it.
 */
export const named = (): {
  readonly record: (node: ESTree.Node) => void;
  readonly of: (node: ESTree.Node) => string;
} => {
  const byNode = new WeakMap<object, string>();

  return {
    record: (node) => {
      if (node.type !== "VariableDeclarator") return;
      if (node.id.type !== "Identifier") return;
      if (node.init === null || node.init === undefined) return;

      byNode.set(node.init, node.id.name);
    },
    of: (node) => {
      if ("id" in node && isNode(node.id) && node.id.type === "Identifier") return node.id.name;
      const own = byNode.get(node);
      if (own !== undefined) return own;
      let ancestor: ESTree.Node | null | undefined = node.parent;
      while (ancestor !== null && ancestor !== undefined) {
        if (ancestor.type === "VariableDeclarator" && ancestor.id.type === "Identifier") {
          return `the body of ${ancestor.id.name}`;
        }
        if (ancestor.type === "FunctionDeclaration" && ancestor.id) {
          return `the body of ${ancestor.id.name}`;
        }
        ancestor = ancestor.parent;
      }
      return "this function";
    },
  };
};

/**
 * `Effect.fn("name")(function* ...)` and `Effect.fnUntraced(...)` define a function too. The
 * object is not inspected, so any `<object>.fn(...)` call counts.
 */
export const isEffectFn = (init: ESTree.Node): boolean => {
  if (init.type !== "CallExpression") return false;
  const wrapper = init.callee.type === "CallExpression" ? init.callee.callee : init.callee;
  return (
    wrapper.type === "MemberExpression" &&
    wrapper.property.type === "Identifier" &&
    (wrapper.property.name === "fn" || wrapper.property.name === "fnUntraced")
  );
};

export const definesFunction = (init: ESTree.Node | null | undefined): boolean =>
  init !== null &&
  init !== undefined &&
  (init.type === "ArrowFunctionExpression" ||
    init.type === "FunctionExpression" ||
    isEffectFn(init));

/** Identifiers a node refers to as values: not `a.name`, not `{ name: 1 }`, not `{ name }` keys. */
export const referencedNames = (node: ESTree.Node): ReadonlyArray<string> => {
  const found: Array<string> = [];
  const visit = (current: ESTree.Node): void => {
    if (current.type === "Identifier") {
      const parent = current.parent;
      const isMemberName =
        parent?.type === "MemberExpression" && parent.property === current && !parent.computed;
      const isKey =
        parent?.type === "Property" &&
        parent.key === current &&
        !parent.computed &&
        !parent.shorthand;
      if (!isMemberName && !isKey) found.push(current.name);
    }
    for (const child of children(current)) visit(child);
  };
  visit(node);
  return found;
};
