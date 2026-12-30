const FUNCTIONS = new Set([
  'FunctionDecl',
  'CXXMethodDecl',
  'CXXConstructorDecl',
  'CXXConversionDecl',
  'CXXDestructorDecl',
]);
const CONTAINERS = new Set([
  'TranslationUnitDecl',
  'NamespaceDecl',
  'LinkageSpecDecl',
  'FriendDecl',
]);

/**
 * Finds the templates that nobody uses, and the functions of a template that nobody calls. The
 * compilers barely look inside them, so an error there goes unnoticed until someone uses them.
 *
 * It reads the syntax tree that Clang writes: for each use of a template there is a copy with its
 * types in place, which keeps the position of the text it comes from. Where the tree only mentions a
 * copy that is written somewhere else, it has no position.
 *
 * @returns {{ name: string, offset: number }[]}
 */
export function unusedTemplates(tree) {
  const written = [];
  const used = new Set();
  const templates = new Map();

  function visit(node, scope) {
    if (isIncluded(node)) return;
    const { kind, inner = [] } = node;
    if (CONTAINERS.has(kind)) {
      const names = node.name ? [...scope.names, node.name] : scope.names;
      inner.forEach((child) => visit(child, { ...scope, names }));
    } else if (kind === 'ClassTemplateDecl') {
      for (const child of inner) {
        if (child.kind === 'CXXRecordDecl') visitClass(child, { ...scope, written: !scope.copy });
        else visit(child, scope);
      }
    } else if (kind === 'ClassTemplatePartialSpecializationDecl') {
      visitClass(node, { ...scope, written: !scope.copy });
    } else if (kind === 'ClassTemplateSpecializationDecl') {
      visitClass(node, { ...scope, written: false, copy: true });
    } else if (kind === 'CXXRecordDecl' && !node.isImplicit) {
      visitClass(node, { ...scope, nested: true });
    } else if (kind === 'FunctionTemplateDecl') {
      const original = { ...classOf(node, scope), written: !scope.copy };
      inner
        .filter((child) => FUNCTIONS.has(child.kind))
        .forEach((child, index) => visitFunction(child, index === 0 ? original : { copy: true }));
    } else if (FUNCTIONS.has(kind)) {
      visitFunction(node, classOf(node, scope));
    } else if (kind === 'VarTemplateDecl') {
      if (!scope.copy) add(node, scope);
      inner.forEach((child) => visit(child, scope));
    } else if (kind === 'VarTemplateSpecializationDecl' && node.loc) {
      used.add(positionOf(node));
    }
  }

  function visitClass(node, scope) {
    if (!node.completeDefinition) return;
    if (scope.copy) used.add(positionOf(ownNameIn(node) ?? node));
    const inside = { ...scope, nested: false, names: [...scope.names, node.name] };
    if (scope.written) {
      if (!scope.nested) inside.owner = add(node, scope);
      templates.set(node.id, inside);
    }
    node.inner?.forEach((child) => visit(child, inside));
  }

  /** A function written outside its class template belongs to it all the same. */
  function classOf(node, scope) {
    return templates.get(node.parentDeclContextId) ?? scope;
  }

  function visitFunction(node, scope) {
    const hasBody = node.inner?.some(
      ({ kind }) => kind === 'CompoundStmt' || kind === 'CXXTryStmt',
    );
    if (!hasBody || node.explicitlyDefaulted) return;
    if (scope.copy) used.add(positionOf(node));
    else if (scope.written) add(node, scope);
  }

  function add(node, { names, owner }) {
    const offset = positionOf(node);
    written.push({ name: [...names, node.name].join('::'), offset, owner });
    return offset;
  }

  visit(tree, { names: [] });
  // The functions of a class that nobody uses go without saying.
  return written
    .filter(({ offset, owner }) => !used.has(offset) && (owner === undefined || used.has(owner)))
    .map(({ name, offset }) => ({ name, offset }));
}

/**
 * Every class has its own name declared inside, and in a copy it still points to the template. The
 * copy itself does not when someone writes `template class Stack<int>;`: it is where that is asked.
 */
function ownNameIn(node) {
  return node.inner.find(({ isImplicit, name }) => isImplicit && name === node.name);
}

function positionOf({ loc }) {
  return (loc.expansionLoc ?? loc).offset;
}

/** What comes from the header of a library is not for the example to use. */
function isIncluded({ loc }) {
  return Boolean((loc?.expansionLoc ?? loc)?.includedFrom);
}
