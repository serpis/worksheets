(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.DSL = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  const SYMBOL_MAP = {
    "+": "+",
    "-": "-",
    "*": "*",
    "×": "*",
    "/": "/",
    "÷": "/",
    "%": "%",
  };

  const ALLOWED_IDENTIFIERS = new Set(["a", "b", "res", "op"]);
  const LOGICAL_SPLIT_REGEX = /\s+(och|eller)\s+/i;

  const normalizeSymbol = (symbol) => {
    const trimmed = symbol.trim();
    if (!SYMBOL_MAP[trimmed]) {
      return null;
    }
    return SYMBOL_MAP[trimmed];
  };

  const createLineError = (line, message) => {
    const error = new Error(message);
    error.line = line;
    return error;
  };

  const parseNumber = (lexeme, line) => {
    if (!/^[-+]?\d+$/.test(lexeme.trim())) {
      throw createLineError(line, `"${lexeme}" är inte ett giltigt heltal.`);
    }
    return Number(lexeme);
  };

  const parseValue = (lexeme, line) => {
    const trimmed = lexeme.trim();
    const numberMatch = trimmed.match(/^[-+]?\d+$/);
    if (numberMatch) {
      return { type: "number", value: Number(trimmed) };
    }

    const normalizedSymbol = normalizeSymbol(trimmed);
    if (normalizedSymbol) {
      return { type: "symbol", value: normalizedSymbol };
    }

    const lowered = trimmed.toLowerCase();
    if (ALLOWED_IDENTIFIERS.has(lowered)) {
      return { type: "identifier", value: lowered };
    }

    throw createLineError(line, `Kan inte tolka värdet "${lexeme}".`);
  };

  const parseTerm = (lexeme, line) => {
    const trimmed = lexeme.trim();
    if (/^[-+]?\d+$/.test(trimmed)) {
      return { type: "number", value: Number(trimmed) };
    }
    const lowered = trimmed.toLowerCase();
    if (ALLOWED_IDENTIFIERS.has(lowered)) {
      return { type: "identifier", value: lowered };
    }
    throw createLineError(line, `Ogiltigt uttryck "${lexeme}".`);
  };

  const parseArithmeticExpr = (text, line) => {
    const expr = text.trim();
    if (!expr) {
      throw createLineError(line, "Tomt aritmetiskt uttryck.");
    }

    const trySplit = (symbols) => {
      for (let i = expr.length - 1; i >= 0; i -= 1) {
        const ch = expr[i];
        if (!symbols.includes(ch)) {
          continue;
        }
        const leftRaw = expr.slice(0, i);
        const rightRaw = expr.slice(i + 1);
        if (!leftRaw.trim() || !rightRaw.trim()) {
          continue;
        }
        return { leftRaw, operatorChar: ch, rightRaw };
      }
      return null;
    };

    const precedence = [
      ["+", "-"],
      ["*", "×", "/", "÷", "%"],
    ];

    for (const symbols of precedence) {
      const split = trySplit(symbols);
      if (!split) {
        continue;
      }
      const left = parseArithmeticExpr(split.leftRaw, line);
      const operator = normalizeSymbol(split.operatorChar);
      if (!operator) {
        throw createLineError(line, `Operatorn "${split.operatorChar}" stöds inte.`);
      }
      const right = parseArithmeticExpr(split.rightRaw, line);
      return { type: "arithmetic", left, operator, right };
    }

    return { type: "arithmetic", left: parseTerm(expr, line) };
  };

  const parseEquality = (lineText, line) => {
    const match = lineText.match(/^(.*?)\s*==\s*(.+)$/);
    if (!match) {
      return null;
    }
    const expr = parseArithmeticExpr(match[1], line);
    const value = parseValue(match[2], line);
    return { type: "equals", line, expr, value };
  };

  const parseComparisonPredicate = (lineText, line) => {
    const match = lineText.match(/^(.*?)\s*(<=|>=|<|>)\s*(.+)$/);
    if (!match) {
      return null;
    }
    const left = parseArithmeticExpr(match[1], line);
    const right = parseArithmeticExpr(match[3], line);
    return { type: "comparison", line, left, operator: match[2], right };
  };

  const parseRangePredicate = (lineText, line) => {
    const match = lineText.match(/^(.*?)\s+(?:in|i)\s+\[\s*(.+)\s*\]\s*$/i);
    if (!match) {
      return null;
    }
    const expr = parseArithmeticExpr(match[1], line);
    const rawValues = match[2]
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part.length);

    if (!rawValues.length) {
      throw createLineError(line, "Intervallet är tomt.");
    }

    const numericValues = rawValues.filter((value) => /^[-+]?\d+$/.test(value));
    if (rawValues.length === 2 && numericValues.length === 2) {
      const min = Number(rawValues[0]);
      const max = Number(rawValues[1]);
      if (max < min) {
        throw createLineError(line, "Intervallgränserna är fel: max måste vara >= min.");
      }
      return { type: "range", line, mode: "interval", expr, min, max };
    }

    const values = rawValues.map((value) => parseValue(value, line));
    return { type: "range", line, mode: "set", expr, values };
  };

  const SUPPORTED_FUNCTIONS = new Set(["är_2pot", "är_heltal"]);

  const parseFunctionPredicate = (text, line) => {
    const fnMatch = text.match(/^([a-zA-Z_åäöÅÄÖ0-9]+)\s*\((.+)\)$/);
    if (!fnMatch) {
      return null;
    }
    const name = fnMatch[1].toLowerCase();
    if (!SUPPORTED_FUNCTIONS.has(name)) {
      return null;
    }
    const expr = parseArithmeticExpr(fnMatch[2], line);
    return { type: "function", line, name, argument: expr };
  };

  const parseBasicPredicate = (text, line) => {
    const trimmed = text.trim();
    if (!trimmed) {
      throw createLineError(line, "Regeln saknar innehåll.");
    }

    const equality = parseEquality(trimmed, line);
    if (equality) {
      return equality;
    }

    const range = parseRangePredicate(trimmed, line);
    if (range) {
      return range;
    }

    const comparison = parseComparisonPredicate(trimmed, line);
    if (comparison) {
      return comparison;
    }

    const fnPredicate = parseFunctionPredicate(trimmed, line);
    if (fnPredicate) {
      return fnPredicate;
    }

    throw createLineError(line, `Förstår inte regeln "${trimmed}".`);
  };

  const parseLogicalPredicate = (text, line) => {
    const tokens = text.split(LOGICAL_SPLIT_REGEX);
    if (tokens.length === 1) {
      return parseBasicPredicate(text, line);
    }

    if (tokens.length % 2 === 0) {
      throw createLineError(line, "Ogiltig logisk regel. Saknar uttryck efter operator.");
    }

    let node = parseBasicPredicate(tokens[0], line);
    for (let i = 1; i < tokens.length; i += 2) {
      const connector = tokens[i].toLowerCase();
      const operator = connector === "och" ? "and" : "or";
      const right = parseBasicPredicate(tokens[i + 1], line);
      node = { type: "logical", line, operator, left: node, right };
    }
    return node;
  };

  const parsePredicate = (text, line) => parseLogicalPredicate(text, line);

  const parseStatement = (text, line) => {
    const implicationIdx = text.indexOf("|->");
    if (implicationIdx !== -1) {
      const left = text.slice(0, implicationIdx).trim();
      const right = text.slice(implicationIdx + 3).trim();
      if (!left || !right) {
        throw createLineError(line, "En implikation behöver både villkor och konsekvens.");
      }
      return {
        type: "implication",
        line,
        condition: parsePredicate(left, line),
        consequence: parsePredicate(right, line),
      };
    }

    return { type: "predicate", line, predicate: parsePredicate(text, line) };
  };

  const parseDSL = (text) => {
    const lines = text.split(/\r?\n/);
    const statements = [];
    lines.forEach((rawLine, index) => {
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith("#")) {
        return;
      }
      statements.push(parseStatement(trimmed, index + 1));
    });
    return statements;
  };

  const computeResult = (op, a, b) => {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        if (b === 0) {
          throw new Error("Division med noll stöds inte.");
        }
        return a / b;
      case "%":
        if (b === 0) {
          throw new Error("Modulo med noll stöds inte.");
        }
        return a % b;
      default:
        throw new Error(`Okänt räknesätt "${op}".`);
    }
  };

  const valueFromTerm = (term, context) => {
    if (term.type === "number") {
      return term.value;
    }
    if (term.type === "identifier") {
      const key = term.value;
      if (!(key in context)) {
        throw new Error(`Värdet ${key} saknas i kontexten.`);
      }
      return context[key];
    }
    if (term.type === "arithmetic") {
      return evaluateExpr(term, context);
    }
    throw new Error("Okänt term-typ.");
  };

  const evaluateExpr = (expr, context) => {
    const leftVal = valueFromTerm(expr.left, context);
    if (!expr.operator) {
      return leftVal;
    }
    const rightVal = valueFromTerm(expr.right, context);
    switch (expr.operator) {
      case "+":
        return leftVal + rightVal;
      case "-":
        return leftVal - rightVal;
      case "*":
        return leftVal * rightVal;
      case "/":
        if (rightVal === 0) {
          throw new Error("Division med noll stöds inte.");
        }
        return leftVal / rightVal;
      case "%":
        if (rightVal === 0) {
          throw new Error("Modulo med noll stöds inte.");
        }
        return leftVal % rightVal;
      default:
        throw new Error(`Operatorn ${expr.operator} stöds inte.`);
    }
  };

  const resolveValue = (value, context) => {
    switch (value.type) {
      case "number":
        return value.value;
      case "identifier":
        if (!(value.value in context)) {
          throw new Error(`Värdet ${value.value} saknas i kontexten.`);
        }
        return context[value.value];
      case "symbol":
        return value.value;
      default:
        throw new Error("Okänt värde-typ.");
    }
  };

  const isPowerOfTwo = (value) => {
    if (!Number.isInteger(value) || value <= 0) {
      return false;
    }
    let current = value;
    while (current % 2 === 0) {
      current /= 2;
    }
    return current === 1;
  };

  const evaluatePredicate = (predicate, context) => {
    if (predicate.type === "logical") {
      const left = evaluatePredicate(predicate.left, context);
      if (predicate.operator === "and") {
        return left && evaluatePredicate(predicate.right, context);
      }
      return left || evaluatePredicate(predicate.right, context);
    }

    if (predicate.type === "function") {
      const value = evaluateExpr(predicate.argument, context);
      switch (predicate.name) {
        case "är_2pot":
          return isPowerOfTwo(value);
        case "är_heltal":
          return Number.isInteger(value);
        default:
          throw new Error(`Funktionen ${predicate.name} stöds inte.`);
      }
    }

    if (predicate.type === "equals") {
      const left = evaluateExpr(predicate.expr, context);
      const right = resolveValue(predicate.value, context);
      return left === right;
    }

    if (predicate.type === "comparison") {
      const left = evaluateExpr(predicate.left, context);
      const right = evaluateExpr(predicate.right, context);
      switch (predicate.operator) {
        case "<":
          return left < right;
        case ">":
          return left > right;
        case "<=":
          return left <= right;
        case ">=":
          return left >= right;
        default:
          throw new Error(`Operatorn ${predicate.operator} stöds inte.`);
      }
    }

    if (predicate.type === "range") {
      const value = evaluateExpr(predicate.expr, context);
      if (predicate.mode === "interval") {
        return value >= predicate.min && value <= predicate.max;
      }
      if (predicate.mode === "set") {
        return predicate.values.some((allowed) => value === resolveValue(allowed, context));
      }
    }

    throw new Error("Okänd predikat-typ.");
  };

  const evaluateRules = (rules, contextInput) => {
    if (!rules || !rules.length) {
      return true;
    }
    const normalizedOp = normalizeSymbol(contextInput.op || contextInput.operator || "");
    const opValue = normalizedOp || contextInput.op;
    if (!opValue) {
      throw new Error("Okänt räknesätt i DSL-evalueringen.");
    }

    const context = {
      a: contextInput.a,
      b: contextInput.b,
      op: opValue,
    };
    context.res = computeResult(opValue, context.a, context.b);

    return rules.every((rule) => {
      if (rule.type === "predicate") {
        return evaluatePredicate(rule.predicate, context);
      }
      if (rule.type === "implication") {
        const condition = evaluatePredicate(rule.condition, context);
        if (!condition) {
          return true;
        }
        return evaluatePredicate(rule.consequence, context);
      }
      throw new Error("Okänd regel-typ.");
    });
  };

  return { parseDSL, evaluateRules };
});
