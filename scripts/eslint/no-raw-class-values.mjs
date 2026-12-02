// Match the color and length values covered by the original token check.
const rawValue = /#[0-9a-f]{3,8}(?![0-9a-f])|\[(?:rgb|hsl|\d+(?:\.\d+)?(?:px|rem|em|vh|vw))/i;

function containsRawLiteral(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return false;
  seen.add(value);
  if (value.type === 'LiteralPrimitive' && typeof value.value === 'string' && rawValue.test(value.value)) return true;
  if (value.type === 'LiteralMap' && value.keys?.some((key) => rawValue.test(key.key))) return true;
  return Object.entries(value).some(([key, child]) => {
    if (['parent', 'loc', 'sourceSpan', 'absoluteSpan', 'span'].includes(key)) return false;
    return Array.isArray(child)
      ? child.some((item) => containsRawLiteral(item, seen))
      : containsRawLiteral(child, seen);
  });
}

export default {
  meta: {
    type: 'problem',
    schema: [],
    messages: { rawValue: 'Use design tokens instead of raw color or length values in classes.' }
  },
  create(context) {
    const report = (node) => context.report({ node, messageId: 'rawValue' });
    return {
      TextAttribute(node) {
        if (node.name === 'class' && rawValue.test(node.value)) report(node);
      },
      BoundAttribute(node) {
        if (
          (node.__originalType === 2 && rawValue.test(node.name)) ||
          (['class', 'ngClass'].includes(node.name) && containsRawLiteral(node.value?.ast))
        ) {
          report(node);
        }
      }
    };
  }
};
