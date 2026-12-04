// Match the color and length values covered by the original token check.
const rawValue = /#[0-9a-f]{3,8}(?![0-9a-f])|\[(?:rgb|hsl|\d+(?:\.\d+)?(?:px|rem|em|vh|vw))/i;

function containsRawLiteral(value) {
  if (!value) return false;
  switch (value.type) {
    case 'LiteralPrimitive':
      return typeof value.value === 'string' && rawValue.test(value.value);
    case 'LiteralMap':
      return value.keys.some((key) => rawValue.test(key.key));
    case 'LiteralArray':
      return value.expressions.some(containsRawLiteral);
    case 'Interpolation':
      return value.strings.some((text) => rawValue.test(text)) || value.expressions.some(containsRawLiteral);
    case 'Conditional':
      return containsRawLiteral(value.trueExp) || containsRawLiteral(value.falseExp);
    case 'Binary':
      if (value.operation === '&&') return containsRawLiteral(value.right);
      if (['+', '||', '??'].includes(value.operation)) {
        return containsRawLiteral(value.left) || containsRawLiteral(value.right);
      }
      return false;
    case 'ParenthesizedExpression':
    case 'NonNullAssert':
      return containsRawLiteral(value.expression);
    default:
      return false;
  }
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
