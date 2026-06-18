// TypeScript glossary — the type-system terms a senior frontend engineer is
// expected to wield fluently in interviews and review. Each entry is its own
// indexable page: a short one-line definition (used in the index list and as
// the SEO meta description), a body of authored blocks, optional deep-links
// into the practice drills, and a few related-term cross-links. All prose is
// original and cross-checked against the documented behaviour of TypeScript
// per the official handbook; no text is reproduced from any source.
//
// Block vocab (shared with glossaryCore.js / aiQuestions.js):
//   { t:'p'|'h'|'ul'|'ol'|'note'|'warn', v }   prose ('p'/list items may carry authored inline HTML; escape a bare < as &lt;)
//   { t:'code', v, caption? }                   static, highlighted code (TS is not runnable here — never set run:true)
//
// Entry shape:
//   { term, slug, aliases?, categories[1..3], short, blocks[], practice[0..3], see[3..5] }

export const glossaryTs = [
  {
    term: 'type vs interface',
    slug: 'type-vs-interface',
    aliases: ['type alias', 'interface vs type'],
    categories: ['TypeScript'],
    short: 'Two ways to name object shapes, with different powers and merge rules.',
    blocks: [
      { t: 'p', v: 'TypeScript gives you two tools for naming a shape: an <strong>interface</strong> and a <strong>type alias</strong>. For describing the structure of an object they overlap almost completely, but they differ in what else they can express and in how they behave when declared more than once.' },
      { t: 'h', v: 'How they differ' },
      { t: 'p', v: 'An <code>interface</code> can only describe an object or function shape, supports <code>extends</code>, and is <em>open</em> — two interfaces with the same name in the same scope are merged (declaration merging). A <code>type</code> alias names <em>any</em> type — unions, intersections, primitives, tuples, mapped and conditional types — but is <em>closed</em>: redeclaring the same name is an error.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Same object shape expressed both ways, then the cases only one can handle.', v: `interface User {
  id: number;
  name: string;
}

type UserAlias = {
  id: number;
  name: string;
};

// Only a type can name a union or a primitive:
type Id = number | string;

// Interfaces merge; a second declaration adds to the first:
interface User {
  email: string; // User now has id, name, AND email
}` },
      { t: 'h', v: 'When to reach for which' },
      { t: 'ul', v: [
        'Use <code>interface</code> for public object/class contracts and library types — it reads clearly, supports <code>extends</code>, and allows consumers to augment it.',
        'Use <code>type</code> when you need a union, intersection, tuple, mapped, or conditional type — interfaces simply cannot express those.',
        'For a plain internal object shape, either works; many teams default to <code>interface</code> and switch to <code>type</code> only when they need its extra reach.',
      ] },
      { t: 'warn', v: 'Declaration merging is a feature for interfaces and a footgun for accidental name collisions: two interfaces named <code>Props</code> in the same module silently combine instead of erroring. A <code>type</code> alias would have caught the duplicate. Be deliberate about which guarantee you want.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['ts-generics', 'union-types', 'intersection-types', 'utility-types'],
  },
  {
    term: 'Generics',
    slug: 'ts-generics',
    aliases: ['generic types', 'type parameters'],
    categories: ['TypeScript', 'Patterns'],
    short: 'Type parameters that let a definition work over many types safely.',
    blocks: [
      { t: 'p', v: '<strong>Generics</strong> let you write a function, class, or type that works over a <em>family</em> of types while preserving the relationship between them. A type parameter (conventionally <code>T</code>) stands in for a type the caller supplies, so the same definition stays fully type-safe across every concrete type.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You declare type parameters in angle brackets and use them like ordinary types in the signature. TypeScript usually <em>infers</em> them from the arguments, so you rarely write them explicitly. A <code>extends</code> clause <em>constrains</em> a parameter, and a constrained parameter still remembers the exact type passed in — that is the whole point over using a wide type like <code>any</code>.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'identity preserves the exact type; getProp is constrained to real keys.', v: `function identity<T>(value: T): T {
  return value;
}

const n = identity(42);      // T inferred as number, n: number
const s = identity("hi");    // T inferred as string, s: string

// A constrained generic: K must be a key of T
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: "Ada" };
const name = getProp(user, "name"); // typed as string
// getProp(user, "nope") -> compile error: not a key of user` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Container and collection types — <code>Array&lt;T&gt;</code>, <code>Map&lt;K, V&gt;</code>, <code>Promise&lt;T&gt;</code> — where the element type must flow through.',
        'Functions whose output type depends on the input type, so the relationship survives the call.',
        'Reusable utilities and React components (<code>useState&lt;T&gt;</code>, a generic <code>List&lt;T&gt;</code>) that must adapt to whatever the caller passes.',
      ] },
      { t: 'warn', v: 'Do not add a type parameter that appears only once. If <code>T</code> is used in a single position it is not relating anything — it is just an obscure way to write <code>any</code> or <code>unknown</code>. A generic earns its keep only when the same parameter links two or more positions together.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['keyof', 'utility-types', 'conditional-types', 'mapped-types'],
  },
  {
    term: 'Union types',
    slug: 'union-types',
    aliases: ['union', 'or type'],
    categories: ['TypeScript'],
    short: 'A value that may be any one of several types, written A | B.',
    blocks: [
      { t: 'p', v: 'A <strong>union type</strong> describes a value that can be one of several types: <code>A | B</code> means "either an <code>A</code> or a <code>B</code>". It is the type-system equivalent of "or", and it is how you model a value whose exact type is not fixed.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'On a value of a union type you may only access members that exist on <em>every</em> member of the union — the common subset. To use anything type-specific you first have to <em>narrow</em> the union down (with a <code>typeof</code> check, a property test, or an equality comparison) so the compiler knows which branch you are in.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A union parameter, narrowed before its type-specific methods are used.', v: `function formatId(id: number | string): string {
  if (typeof id === "number") {
    return id.toFixed(0); // here id is number
  }
  return id.trim();        // here id is string
}

type Status = "idle" | "loading" | "error"; // a union of literals
let s: Status = "idle";
// s = "done"; -> error: not one of the allowed members` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Function inputs that legitimately accept more than one shape (<code>number | string</code>).',
        'Modeling a finite set of states as a union of string literals — clearer and safer than loose strings.',
        'Optional or nullable values, which are unions with <code>undefined</code> or <code>null</code>.',
      ] },
      { t: 'warn', v: 'Members shared across a union are accessible, but the union as a whole is only as usable as its narrowest common part. If you find yourself casting to reach a property, you probably want a <em>discriminated union</em> with a shared tag field so the compiler can narrow for you.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['intersection-types', 'discriminated-union', 'type-narrowing', 'literal-types'],
  },
  {
    term: 'Intersection types',
    slug: 'intersection-types',
    aliases: ['intersection', 'and type'],
    categories: ['TypeScript'],
    short: 'A type that combines several types into one, written A & B.',
    blocks: [
      { t: 'p', v: 'An <strong>intersection type</strong> combines several types into one with <code>A &amp; B</code>: the result has <em>all</em> the members of every type at once. Where a union is "or", an intersection is "and" — a value of <code>A &amp; B</code> must satisfy both <code>A</code> and <code>B</code>.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Intersecting two object types merges their members. This is the structural cousin of <code>interface extends</code>, and the common way to express "these capabilities, plus these". When the same property appears in both with incompatible types, the result is <code>never</code> for that property — there is no value that can be both.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Composing object shapes, and the impossible primitive intersection.', v: `interface HasId { id: number; }
interface HasTimestamps { createdAt: Date; updatedAt: Date; }

type Entity = HasId & HasTimestamps;

const row: Entity = {
  id: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
}; // must satisfy ALL three members

// Intersecting incompatible primitives yields never:
type Impossible = number & string; // never — no value is both` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Composing object shapes from smaller reusable pieces (mixins, capability bundles).',
        'Adding fields to a generic type — <code>T &amp; { id: string }</code> augments whatever <code>T</code> is.',
        'Combining a base props type with extra props in a component without inheritance.',
      ] },
      { t: 'warn', v: 'Intersecting object types with a clashing property does not error at the alias — it quietly makes that property <code>never</code>, and the error only surfaces later when you try to assign a value. Intersections are for combining <em>compatible</em> shapes; for mutually exclusive options reach for a union instead.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['union-types', 'type-vs-interface', 'never-type', 'ts-generics'],
  },
  {
    term: 'Literal types',
    slug: 'literal-types',
    aliases: ['literal type', 'string literal type'],
    categories: ['TypeScript'],
    short: 'A type whose only allowed value is one specific constant.',
    blocks: [
      { t: 'p', v: 'A <strong>literal type</strong> is a type satisfied by exactly one value: the type <code>"GET"</code> accepts only the string <code>"GET"</code>, the type <code>42</code> only the number <code>42</code>. On their own they are narrow; combined in a union they become an expressive, closed set of allowed values.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'TypeScript <em>widens</em> a literal to its base type by default — <code>let x = "GET"</code> has type <code>string</code>, not <code>"GET"</code> — because the variable is mutable. A <code>const</code> binding, an explicit literal type annotation, or <code>as const</code> preserves the narrow literal. A union of literals then gives you an enum-like set without any runtime cost.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Widening on let, the narrow union, and a literal-union parameter.', v: `let loose = "GET";          // type widens to string
const exact = "GET";        // type stays "GET" (literal)

type Method = "GET" | "POST" | "PUT" | "DELETE";

function request(url: string, method: Method) {
  // method is restricted to the four allowed strings
}

request("/api", "GET");   // ok
// request("/api", "PATCH"); -> error: not a Method` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Modeling a fixed set of options (HTTP methods, sizes, variants) as a string-literal union.',
        'Discriminant fields in a tagged union, where each variant carries a distinct literal tag.',
        'Numeric or boolean literals when only specific values are valid (an axis of <code>0 | 1</code>).',
      ] },
      { t: 'warn', v: 'Widening surprises people: passing an object literal whose property holds <code>"GET"</code> infers <code>string</code> for that property, so it no longer satisfies a literal-union parameter. Use <code>as const</code> on the object, or annotate the property type, to keep the literal narrow.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['union-types', 'as-const', 'ts-enum', 'discriminated-union'],
  },
  {
    term: 'Enums',
    slug: 'ts-enum',
    aliases: ['enum', 'enumeration', 'const enum'],
    categories: ['TypeScript'],
    short: 'A named set of constants that also emits a runtime object.',
    blocks: [
      { t: 'p', v: 'An <strong>enum</strong> defines a named set of related constants. Unlike most TypeScript constructs, a regular <code>enum</code> is not purely a type — it compiles to a real JavaScript object, so it exists at runtime and can be iterated or reverse-mapped.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A numeric enum auto-numbers its members from <code>0</code> and also builds a reverse map (number back to name). A string enum assigns explicit string values and has no reverse map. A <code>const enum</code> is erased at compile time — its uses are inlined as literals, leaving no runtime object at all. The enum name doubles as both a type and a value.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Numeric, string, and const enums — note what each leaves at runtime.', v: `enum Direction {
  Up,    // 0
  Down,  // 1
}
const d: Direction = Direction.Up;        // value
function move(dir: Direction) {}          // type

enum Color {
  Red = "RED",
  Green = "GREEN",
}

// Erased at compile time; usages inlined, no runtime object:
const enum Size {
  Small,
  Large,
}` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'When you need the constant set to exist at runtime — to iterate members or reverse-map a value.',
        'Interop with code or APIs that already use enum-style numeric or string constants.',
        'For a purely compile-time set, prefer a union of string literals: zero runtime cost and easier to read.',
      ] },
      { t: 'warn', v: 'Numeric enums are loosely checked — any number is assignable to a numeric enum parameter, defeating the safety. They also emit code that breaks tree-shaking and surprises people with reverse mappings. Many teams avoid them entirely in favour of <code>as const</code> objects or literal unions.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['literal-types', 'union-types', 'as-const', 'ts-typeof'],
  },
  {
    term: 'Type narrowing',
    slug: 'type-narrowing',
    aliases: ['narrowing', 'control flow analysis'],
    categories: ['TypeScript'],
    short: 'Refining a broad type to a more specific one within a code branch.',
    blocks: [
      { t: 'p', v: '<strong>Type narrowing</strong> is how TypeScript refines a value from a broad type to a more specific one inside a branch of code. After a check that rules out some possibilities, the compiler treats the value as the narrower type for the rest of that branch — this is <em>control-flow analysis</em>.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The compiler tracks the type of each variable along every path through your code. A guard such as <code>typeof x === "string"</code>, <code>x instanceof Date</code>, an <code>in</code> check, a truthiness test, or an equality comparison against a literal splits the flow: on each side the variable has a narrower type. The narrowing is reset wherever the value could change.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Several built-in narrowing forms, each refining the type in its branch.', v: `function describe(x: string | number | null) {
  if (x === null) {
    return "nothing";       // x: null here
  }
  if (typeof x === "string") {
    return x.toUpperCase();  // x: string here
  }
  return x.toFixed(2);       // x: number here (only option left)
}

function area(shape: { radius: number } | { side: number }) {
  if ("radius" in shape) return Math.PI * shape.radius ** 2; // narrowed by 'in'
  return shape.side ** 2;
}` },
      { t: 'h', v: 'Forms of narrowing' },
      { t: 'ul', v: [
        '<code>typeof</code> for primitives, <code>instanceof</code> for class instances.',
        'The <code>in</code> operator to test for a property, and truthiness checks to remove <code>null</code>/<code>undefined</code>.',
        'Equality against a literal — the engine behind discriminated unions.',
        'Custom <em>type guards</em> and assertion functions for shapes the built-ins cannot express.',
      ] },
      { t: 'warn', v: 'Narrowing is forgotten across a function boundary or after an <code>await</code> — the compiler cannot prove the value did not change, so a refined type may reset to its broad form. Re-check inside the new scope, or capture the narrowed value in a <code>const</code> before crossing the boundary.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['type-guards', 'union-types', 'discriminated-union', 'ts-typeof'],
  },
  {
    term: 'Type guards',
    slug: 'type-guards',
    aliases: ['type guard', 'type predicate', 'user-defined type guard'],
    categories: ['TypeScript'],
    short: 'A function whose return type tells the compiler what a value is.',
    blocks: [
      { t: 'p', v: 'A <strong>type guard</strong> is a function that performs a runtime check and reports the result to the type system through a special return type — a <em>type predicate</em> of the form <code>arg is Type</code>. When it returns <code>true</code>, the compiler narrows the argument to that type for the rest of the branch.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A normal boolean-returning function tells the compiler nothing about <em>why</em> it was true. Annotating the return type as <code>x is Cat</code> turns it into a user-defined guard: TypeScript trusts your check and narrows accordingly. A related form is an <em>assertion function</em> (<code>asserts x is T</code>) that throws instead of returning, narrowing everything after the call.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A predicate guard and an assertion function, each narrowing the caller.', v: `interface Cat { meow(): void; }
interface Dog { bark(): void; }

function isCat(pet: Cat | Dog): pet is Cat {
  return "meow" in pet;
}

function speak(pet: Cat | Dog) {
  if (isCat(pet)) {
    pet.meow(); // narrowed to Cat
  } else {
    pet.bark(); // narrowed to Dog
  }
}

function assertString(x: unknown): asserts x is string {
  if (typeof x !== "string") throw new Error("not a string");
}` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Distinguishing members of a union when a simple <code>typeof</code>/<code>in</code> check is not enough on its own.',
        'Validating data crossing a boundary — API responses, JSON, form input — and narrowing <code>unknown</code> to a known shape.',
        'Reusable predicates like <code>isNonNull</code> that you pass to <code>filter</code> to drop nullable members from an array type.',
      ] },
      { t: 'warn', v: 'A type predicate is a <em>promise the compiler trusts blindly</em> — it does not verify that your runtime check actually proves the type. If <code>isCat</code> returns <code>true</code> for a non-cat, the compiler is now wrong and you get an unsafe narrowing with no warning. Make the runtime check genuinely sufficient.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['type-narrowing', 'unknown-type', 'discriminated-union', 'union-types'],
  },
  {
    term: 'keyof',
    slug: 'keyof',
    aliases: ['keyof operator', 'index type query'],
    categories: ['TypeScript'],
    short: 'An operator producing a union of an object type’s property keys.',
    blocks: [
      { t: 'p', v: 'The <strong>keyof</strong> operator takes an object type and produces a union of its keys as literal types. <code>keyof { a: 1; b: 2 }</code> is <code>"a" | "b"</code>. It is the bridge between a type and the set of strings (or numbers, or symbols) you may use to index into it.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>keyof T</code> evaluates to the union of <code>T</code>’s property names as literals. Paired with an <em>indexed access type</em> <code>T[K]</code> — the type of the property at key <code>K</code> — it lets you write generic code that stays tied to the real shape of an object. This is the foundation of constrained property access and most mapped types.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'keyof yields a key union; constraining K keeps property access type-safe.', v: `interface User {
  id: number;
  name: string;
}

type UserKeys = keyof User; // "id" | "name"

function pluck<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user: User = { id: 1, name: "Ada" };
const id = pluck(user, "id");     // typed as number
const name = pluck(user, "name"); // typed as string
// pluck(user, "email"); -> error: "email" is not keyof User` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Constraining a generic key parameter to the real keys of an object (<code>K extends keyof T</code>).',
        'Deriving a type from an existing one instead of hand-listing keys that can drift out of sync.',
        'Building mapped types that iterate over <code>keyof T</code> to transform every property.',
      ] },
      { t: 'warn', v: '<code>keyof</code> on a type with an index signature returns the index type (e.g. <code>string | number</code>), not a finite literal union — so it will not list specific keys. And remember <code>keyof</code> includes <em>all</em> declared keys, including optional and <code>readonly</code> ones, unless you transform them away.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['ts-typeof', 'mapped-types', 'ts-generics', 'pick-omit'],
  },
  {
    term: 'typeof type operator',
    slug: 'ts-typeof',
    aliases: ['typeof type', 'type query'],
    categories: ['TypeScript'],
    short: 'Extracts the static type of an existing value or binding.',
    blocks: [
      { t: 'p', v: 'In a <em>type</em> position, <strong>typeof</strong> is not the runtime operator — it extracts the static type of an existing value. <code>typeof config</code> gives you the type TypeScript inferred for the <code>config</code> value, so you can derive types from your data instead of writing them twice.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The same keyword does two unrelated jobs depending on context. In an expression, <code>typeof x</code> returns a runtime string like <code>"number"</code>. In a type annotation or alias, <code>typeof x</code> resolves to the compile-time type of <code>x</code>. It pairs naturally with <code>as const</code> and <code>keyof</code> to lift a literal value into a precise type.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Deriving a type from a value, then a key union from that type.', v: `const config = {
  host: "localhost",
  port: 8080,
} as const;

type Config = typeof config;
// { readonly host: "localhost"; readonly port: 8080 }

type ConfigKey = keyof typeof config; // "host" | "port"

function getSetting(key: ConfigKey) {
  return config[key];
}` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Deriving a type from a single source-of-truth object so the two never drift apart.',
        'Turning a constant lookup table or config object into a type with <code>keyof typeof</code>.',
        'Capturing the return type of a function via <code>ReturnType&lt;typeof fn&gt;</code> without restating it.',
      ] },
      { t: 'warn', v: 'Without <code>as const</code>, <code>typeof someObject</code> uses the <em>widened</em> inferred types — string properties become <code>string</code>, not their literal values — so a derived key or value union loses precision. Add <code>as const</code> when you need the literals preserved.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['keyof', 'as-const', 'literal-types', 'utility-types'],
  },
  {
    term: 'Mapped types',
    slug: 'mapped-types',
    aliases: ['mapped type', 'key remapping'],
    categories: ['TypeScript'],
    short: 'Build a new type by transforming each property of another type.',
    blocks: [
      { t: 'p', v: 'A <strong>mapped type</strong> creates a new type by iterating over the keys of an existing one and transforming each property. It is the type-level equivalent of mapping over an object: <code>{ [K in keyof T]: ... }</code> walks every key <code>K</code> and produces a property for it.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The <code>in keyof T</code> clause binds <code>K</code> to each key of <code>T</code> in turn; the body defines that key’s new type, usually in terms of the original <code>T[K]</code>. <em>Modifiers</em> let you add or strip <code>readonly</code> and optionality with <code>+</code>/<code>-</code> prefixes, and an <code>as</code> clause can <em>remap</em> the key name itself. Most built-in utility types are mapped types under the hood.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A hand-written Partial, plus modifier and optional-stripping variants.', v: `type MyPartial<T> = {
  [K in keyof T]?: T[K]; // copy each key, make it optional
};

type Mutable<T> = {
  -readonly [K in keyof T]: T[K]; // strip readonly with the - modifier
};

// Strip optionality and readonly together:
type Concrete<T> = {
  -readonly [K in keyof T]-?: T[K];
};` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Deriving a related type — making every field optional, <code>readonly</code>, or nullable in one stroke.',
        'Building utility types: <code>Partial</code>, <code>Required</code>, <code>Readonly</code>, and <code>Record</code> are all mapped types.',
        'Transforming a shape — renaming keys, wrapping values in <code>Promise</code>, or generating getter signatures.',
      ] },
      { t: 'warn', v: 'A mapped type only iterates the keys it is given, so feeding it a wide type (one with an index signature, or a primitive) produces something unexpected. Mapped types also flatten away interface declaration-merging — the result is a plain object type, not an extendable interface.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['keyof', 'utility-types', 'conditional-types', 'readonly-ts'],
  },
  {
    term: 'Conditional types',
    slug: 'conditional-types',
    aliases: ['conditional type', 'extends ternary', 'infer'],
    categories: ['TypeScript'],
    short: 'A type that chooses between two types based on a relationship test.',
    blocks: [
      { t: 'p', v: 'A <strong>conditional type</strong> picks one of two types based on a relationship test: <code>T extends U ? X : Y</code> resolves to <code>X</code> if <code>T</code> is assignable to <code>U</code>, otherwise <code>Y</code>. It is a type-level ternary, and it is what lets a type compute a result from its inputs.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'The <code>extends</code> here is an assignability test, not inheritance. Conditional types <em>distribute</em> over a union when the checked type is a naked type parameter — the condition is applied to each union member separately. The <code>infer</code> keyword introduces a fresh type variable inside the condition, capturing part of a type (an array element, a return type) for use in the true branch.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A basic conditional, distribution over a union, and infer in action.', v: `type IsString<T> = T extends string ? true : false;

type A = IsString<"hi">;  // true
type B = IsString<42>;    // false

// Distributes over each member of the union:
type C = IsString<string | number>; // boolean (true | false)

// infer captures the element type of an array:
type ElementOf<T> = T extends (infer E)[] ? E : never;
type N = ElementOf<number[]>; // number` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Type-level branching in library code — choosing an output type from an input type.',
        'Extracting a piece of a type with <code>infer</code> (element type, promise value, parameters, return type).',
        'Filtering union members by testing each one and resolving non-matches to <code>never</code>.',
      ] },
      { t: 'warn', v: 'Distribution is a frequent surprise: <code>T extends any ? T[] : never</code> over a union gives a union of arrays, not an array of the union. Wrap the parameter in a tuple — <code>[T] extends [U] ? ...</code> — to switch distribution off when you want the union treated as a whole.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['ts-generics', 'utility-types', 'mapped-types', 'never-type'],
  },
  {
    term: 'Utility types',
    slug: 'utility-types',
    aliases: ['built-in types', 'helper types'],
    categories: ['TypeScript'],
    short: 'Built-in generic types that transform other types for you.',
    blocks: [
      { t: 'p', v: '<strong>Utility types</strong> are the generic type helpers TypeScript ships in its standard library — <code>Partial</code>, <code>Required</code>, <code>Readonly</code>, <code>Pick</code>, <code>Omit</code>, <code>Record</code>, <code>ReturnType</code>, and more. They derive a new type from an existing one so you do not hand-write variants that drift out of sync.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Each is a generic type built from the same primitives you can use yourself — mapped types, conditional types, <code>keyof</code>, and <code>infer</code>. <code>Partial&lt;T&gt;</code> is a mapped type that adds <code>?</code> to each key; <code>ReturnType&lt;T&gt;</code> is a conditional type using <code>infer</code>. Learning the building blocks demystifies the whole catalogue.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A handful of the most-used utility types applied to one shape.', v: `interface User {
  id: number;
  name: string;
  email?: string;
}

type Draft = Partial<User>;        // every field optional
type Whole = Required<User>;       // every field required
type Frozen = Readonly<User>;      // every field readonly
type NameOnly = Pick<User, "name">;// { name: string }
type NoId = Omit<User, "id">;      // everything except id
type ById = Record<number, User>;  // { [k: number]: User }` },
      { t: 'h', v: 'Common ones to know' },
      { t: 'ul', v: [
        '<code>Partial</code> / <code>Required</code> — toggle optionality of every property.',
        '<code>Pick</code> / <code>Omit</code> — select or exclude a set of keys.',
        '<code>Record&lt;K, V&gt;</code> — build a dictionary type from a key set and value type.',
        '<code>ReturnType</code>, <code>Parameters</code>, <code>Awaited</code>, <code>NonNullable</code> — extract types from functions and wrappers.',
      ] },
      { t: 'warn', v: 'Utility types operate only on what they are given. <code>Partial</code> is shallow — nested objects keep their required fields — and <code>Omit</code> on a union does not distribute, quietly dropping keys you expected. Reach for the underlying mapped or conditional type when the built-in does not do what you assumed.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['partial-required', 'pick-omit', 'record-type', 'mapped-types'],
  },
  {
    term: 'Partial & Required',
    slug: 'partial-required',
    aliases: ['Partial', 'Required', 'optional properties'],
    categories: ['TypeScript'],
    short: 'Utility types that make every property optional or every one required.',
    blocks: [
      { t: 'p', v: '<strong>Partial&lt;T&gt;</strong> produces a copy of <code>T</code> with every property made optional; <strong>Required&lt;T&gt;</strong> does the reverse, making every optional property mandatory. They are complementary mapped types for toggling optionality across a whole shape at once.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Both are one-line mapped types. <code>Partial</code> adds the <code>?</code> modifier to each key; <code>Required</code> uses the <code>-?</code> modifier to remove optionality (and with it the implicit <code>undefined</code>). Because they map only the top level, neither reaches into nested objects — they are <em>shallow</em> transforms.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A patch type with Partial; tightening config with Required.', v: `interface User {
  id: number;
  name: string;
  email?: string;
}

// An update payload: any subset of fields may be present.
function updateUser(id: number, patch: Partial<User>) {
  // patch: { id?: number; name?: string; email?: string }
}

updateUser(1, { name: "Ada" }); // ok — only the fields you change

// Force every field to be present (email no longer optional):
type CompleteUser = Required<User>;
// { id: number; name: string; email: string }` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        '<code>Partial</code> for update/patch payloads where any subset of fields may be sent.',
        '<code>Partial</code> for default-options objects merged into a fully-specified config.',
        '<code>Required</code> to assert a fully-populated shape after defaults have been applied.',
      ] },
      { t: 'warn', v: 'Both are shallow. <code>Partial</code> makes only the top-level keys optional — a nested object’s fields stay required — and <code>Required</code> does not strip <code>undefined</code> from a union-typed property, only the optional <code>?</code> marker. For deep variants you need a recursive mapped type.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['utility-types', 'pick-omit', 'mapped-types', 'readonly-ts'],
  },
  {
    term: 'Pick & Omit',
    slug: 'pick-omit',
    aliases: ['Pick', 'Omit', 'select keys'],
    categories: ['TypeScript'],
    short: 'Utility types that build a new shape by selecting or excluding keys.',
    blocks: [
      { t: 'p', v: '<strong>Pick&lt;T, K&gt;</strong> builds a type with only the keys in <code>K</code>; <strong>Omit&lt;T, K&gt;</strong> builds one with every key <em>except</em> those in <code>K</code>. They are the subset-and-complement pair for carving a smaller type out of a larger one.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>Pick</code> is a mapped type over the chosen key union <code>K extends keyof T</code>. <code>Omit</code> is defined in terms of <code>Pick</code> and <code>Exclude</code> — it keeps the keys of <code>T</code> that are not in <code>K</code>. A subtle difference: the keys you give <code>Pick</code> must exist on <code>T</code>, whereas <code>Omit</code> accepts any string key and silently ignores ones that do not exist.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Selecting a public subset and excluding a sensitive field.', v: `interface User {
  id: number;
  name: string;
  passwordHash: string;
}

// Expose only safe fields:
type PublicUser = Pick<User, "id" | "name">;
// { id: number; name: string }

// Or describe what to remove:
type SafeUser = Omit<User, "passwordHash">;
// { id: number; name: string }

// Pick rejects unknown keys; Omit tolerates them:
// type Bad = Pick<User, "nope">; -> error
type Ok = Omit<User, "nope">; // no error, just ignored` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        '<code>Pick</code> to derive a narrow view — a public DTO, a form’s editable fields, a component’s prop subset.',
        '<code>Omit</code> to strip sensitive or server-only fields before sending data to the client.',
        'Either to keep a derived type tied to its source so adding a field updates both.',
      ] },
      { t: 'warn', v: '<code>Omit</code> does not validate its key argument against <code>T</code> — a typo in the key name compiles cleanly and silently removes nothing, so renaming a field can leave a stale <code>Omit</code> that no longer protects anything. <code>Pick</code> is stricter; prefer it when you can express the intent as a selection.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['utility-types', 'partial-required', 'keyof', 'record-type'],
  },
  {
    term: 'Record',
    slug: 'record-type',
    aliases: ['Record', 'dictionary type', 'index type'],
    categories: ['TypeScript'],
    short: 'A utility type for a dictionary with known keys and a value type.',
    blocks: [
      { t: 'p', v: '<strong>Record&lt;K, V&gt;</strong> constructs an object type whose keys come from <code>K</code> and whose values are all of type <code>V</code>. It is the idiomatic way to type a dictionary, lookup table, or map-like object.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>Record</code> is a mapped type: <code>{ [P in K]: V }</code>. When <code>K</code> is a finite union of literals, the result requires <em>every</em> one of those keys to be present. When <code>K</code> is the broad <code>string</code> or <code>number</code>, it behaves like an index signature — any key of that kind is allowed.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A complete lookup keyed by a literal union, and an open dictionary.', v: `type Role = "admin" | "editor" | "viewer";

// Every role must have an entry:
const permissions: Record<Role, boolean> = {
  admin: true,
  editor: true,
  viewer: false,
};

// Open dictionary — any string key, number values:
const scores: Record<string, number> = {};
scores["ada"] = 99;` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'A configuration or permissions table keyed by a known literal union, where missing a key is a bug.',
        'A general dictionary (<code>Record&lt;string, T&gt;</code>) for caches, indexes, and grouped data.',
        'Mapping each member of a union to a handler, color, or label in a single object.',
      ] },
      { t: 'warn', v: 'A <code>Record&lt;string, V&gt;</code> tells the compiler every string key is present, so indexing it returns <code>V</code> rather than <code>V | undefined</code> — a lookup miss is then a silent <code>undefined</code> the type system never warned about. Enable <code>noUncheckedIndexedAccess</code> to make these accesses honest.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['utility-types', 'mapped-types', 'literal-types', 'keyof'],
  },
  {
    term: 'readonly',
    slug: 'readonly-ts',
    aliases: ['readonly modifier', 'ReadonlyArray', 'Readonly'],
    categories: ['TypeScript'],
    short: 'A compile-time modifier preventing reassignment of a property.',
    blocks: [
      { t: 'p', v: 'The <strong>readonly</strong> modifier marks a property as assignable only at construction — any later write is a compile error. It is a purely compile-time guarantee: nothing is frozen at runtime, but the type system stops the code that would mutate it.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'You can mark individual properties <code>readonly</code>, wrap a whole shape with <code>Readonly&lt;T&gt;</code>, use <code>ReadonlyArray&lt;T&gt;</code> (or <code>readonly T[]</code>) for immutable arrays, and prefix tuples. The protection is <em>shallow</em>: a <code>readonly</code> property holding an object still allows that object’s own fields to be mutated.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A readonly property and a readonly array, both shallow.', v: `interface Point {
  readonly x: number;
  readonly y: number;
}

const p: Point = { x: 1, y: 2 };
// p.x = 5; -> error: x is read-only

const nums: readonly number[] = [1, 2, 3];
// nums.push(4); -> error: push does not exist on readonly array

// Shallow only: the nested object can still be mutated.
interface Box { readonly items: string[]; }
const b: Box = { items: [] };
b.items.push("a"); // allowed — only the binding is readonly` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Function parameters you do not intend to mutate — signal and enforce that intent.',
        'Configuration and constant objects that should be set once and never changed.',
        'Array parameters typed <code>readonly T[]</code> to prevent accidental in-place mutation of a caller’s data.',
      ] },
      { t: 'warn', v: '<code>readonly</code> is shallow and compile-time only. It does not deep-freeze, and a <code>readonly</code> type is freely assignable to a mutable one through a function boundary, where the mutation protection is lost. For runtime immutability you still need <code>Object.freeze</code> or a structural-sharing discipline.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['as-const', 'mapped-types', 'utility-types', 'partial-required'],
  },
  {
    term: 'never',
    slug: 'never-type',
    aliases: ['never type', 'bottom type'],
    categories: ['TypeScript'],
    short: 'The type of a value that can never occur, used for impossible cases.',
    blocks: [
      { t: 'p', v: '<strong>never</strong> is the type of a value that can never exist — the <em>bottom type</em>. A function that always throws or never returns has return type <code>never</code>, and a union with no remaining members reduces to <code>never</code>. It represents the impossible.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>never</code> is assignable <em>to</em> every type, but no type (except <code>never</code> itself) is assignable to it. That asymmetry powers exhaustiveness checking: after narrowing a union down to nothing, the variable’s type is <code>never</code>, so assigning it to a <code>never</code>-typed parameter compiles only if every case was truly handled.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Exhaustiveness via a never assertion in the default branch.', v: `type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle": return Math.PI * shape.radius ** 2;
    case "square": return shape.side ** 2;
    default: {
      // If a new Shape is added, shape is no longer never -> compile error here.
      const exhaustive: never = shape;
      return exhaustive;
    }
  }
}

function fail(msg: string): never {
  throw new Error(msg); // never returns normally
}` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Exhaustiveness checks — assigning the leftover case to <code>never</code> catches an unhandled union member at compile time.',
        'The return type of functions that always throw or loop forever.',
        'Filtering union members in conditional types by resolving non-matches to <code>never</code> (it vanishes from the union).',
      ] },
      { t: 'warn', v: 'Seeing <code>never</code> where you did not intend it usually signals a mistake: an intersection of incompatible types, an over-narrowed variable, or a generic that resolved to nothing. Do not confuse it with <code>void</code> — <code>void</code> means "returns, but no useful value"; <code>never</code> means "does not return at all".' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['unknown-type', 'discriminated-union', 'conditional-types', 'type-narrowing'],
  },
  {
    term: 'unknown',
    slug: 'unknown-type',
    aliases: ['unknown type', 'top type'],
    categories: ['TypeScript'],
    short: 'The type-safe top type you must narrow before using.',
    blocks: [
      { t: 'p', v: '<strong>unknown</strong> is the type-safe counterpart to <code>any</code>: it is the <em>top type</em> that any value is assignable to, but unlike <code>any</code> you cannot do anything with an <code>unknown</code> value until you narrow it. It forces you to prove what the value is before you use it.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Anything is assignable to <code>unknown</code>, but <code>unknown</code> is assignable only to <code>unknown</code> and <code>any</code>. You cannot call it, index it, or read its properties directly — the compiler requires a narrowing step (a <code>typeof</code> check, a type guard, an assertion) first. That single rule keeps the unsafety contained.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Accepting unknown input, then narrowing before any use.', v: `function process(input: unknown) {
  // input.toUpperCase(); -> error: must narrow first
  if (typeof input === "string") {
    return input.toUpperCase(); // ok — narrowed to string
  }
  if (Array.isArray(input)) {
    return input.length;        // ok — narrowed to any[]
  }
  return null;
}

// JSON.parse and caught errors are good places for unknown:
const data: unknown = JSON.parse("{}");` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'The type of values crossing a trust boundary — <code>JSON.parse</code> output, API responses, message payloads.',
        'The recommended type for a caught error (<code>catch (e: unknown)</code>) so you must check it before use.',
        'A function parameter that genuinely accepts anything but must be validated before it is touched.',
      ] },
      { t: 'warn', v: 'Reaching for <code>any</code> to silence the "narrow first" requirement defeats the purpose — <code>unknown</code> is doing its job by making you validate. The right response is a type guard or a schema validator, not an assertion that pretends you know the shape when you do not.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['any-type', 'never-type', 'type-guards', 'type-narrowing'],
  },
  {
    term: 'any',
    slug: 'any-type',
    aliases: ['any type', 'implicit any'],
    categories: ['TypeScript'],
    short: 'The escape hatch that disables type checking for a value.',
    blocks: [
      { t: 'p', v: '<strong>any</strong> is TypeScript’s opt-out from type checking. A value typed <code>any</code> can be assigned anywhere, called, indexed, and have any property accessed — the compiler simply stops checking. It is the escape hatch, and using it surrenders the guarantees the type system exists to provide.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: '<code>any</code> is both assignable to and from every type, which makes it <em>contagious</em>: it spreads through expressions, silently turning checked code into unchecked code wherever it flows. The <code>noImplicitAny</code> compiler flag catches the places TypeScript would otherwise infer <code>any</code> on its own (an untyped parameter, an untyped import).' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'any disables every check and quietly infects what it touches.', v: `let value: any = "hello";
value.foo.bar.baz;      // no error — checking is off
value();                // no error
const n: number = value; // no error — any is assignable to number

// Contagion: result is any, so this typo is never caught.
function parse(input: any) {
  return input.data.iutems; // typo, but no error
}` },
      { t: 'h', v: 'When (rarely) to reach for it' },
      { t: 'ul', v: [
        'A pragmatic, temporary bridge while migrating untyped JavaScript — to be replaced, not kept.',
        'Genuinely dynamic interop where no honest type exists yet — preferably isolated behind a typed wrapper.',
        'In almost every other case, <code>unknown</code> is the safer choice: it accepts anything but forces you to narrow.',
      ] },
      { t: 'warn', v: 'A single <code>any</code> can punch a hole through your entire type safety, because it flows outward into everything it touches without a warning. Enable <code>noImplicitAny</code>, prefer <code>unknown</code> at boundaries, and treat each explicit <code>any</code> as debt to be paid down, not a default.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['unknown-type', 'never-type', 'type-guards', 'satisfies'],
  },
  {
    term: 'satisfies operator',
    slug: 'satisfies',
    aliases: ['satisfies', 'satisfies keyword'],
    categories: ['TypeScript'],
    short: 'Checks a value against a type without widening its inferred type.',
    blocks: [
      { t: 'p', v: 'The <strong>satisfies</strong> operator checks that an expression matches a type <em>without</em> changing the type TypeScript infers for it. You get the validation of a type annotation while keeping the precise, narrow type of the literal you wrote.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'A type annotation (<code>const x: T = ...</code>) forces the value to have type <code>T</code>, widening away any extra precision. <code>satisfies</code> instead verifies the value is assignable to <code>T</code> and then lets the value keep its own inferred type. So you catch mistakes against the contract but still index into the specific keys and read the literal values you defined.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Annotation widens away the keys; satisfies validates yet keeps them.', v: `type Config = Record<string, string | number>;

// With annotation: validated, but type is widened to the Record.
const a: Config = { host: "localhost", port: 8080 };
// a.port is string | number, and a.host autocompletes loosely.

// With satisfies: validated AND precise.
const b = {
  host: "localhost",
  port: 8080,
} satisfies Config;

b.port;        // typed as number, not string | number
b.host;        // typed as string
// b.nope;     -> error: nope does not exist on b` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Typing a constant config or lookup object where you want both validation and precise key/value types.',
        'Catching a missing or misspelled property against a contract without losing literal inference.',
        'Pairing with <code>as const</code> when you need both immutability and a conformance check.',
      ] },
      { t: 'warn', v: '<code>satisfies</code> is not a cast — it can only <em>verify</em> assignability, never override it. If the value does not match the type it is a compile error, which is the point. Use <code>as</code> only when you must force a type the compiler cannot prove; reach for <code>satisfies</code> when you want it to keep checking.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['as-const', 'ts-typeof', 'literal-types', 'record-type'],
  },
  {
    term: 'as const',
    slug: 'as-const',
    aliases: ['const assertion', 'as-const'],
    categories: ['TypeScript'],
    short: 'An assertion that infers the narrowest, deeply-readonly literal type.',
    blocks: [
      { t: 'p', v: 'A <strong>const assertion</strong> — writing <code>as const</code> after a literal — tells TypeScript to infer the narrowest possible type and make it deeply <code>readonly</code>. Strings stay as their literal types, arrays become <code>readonly</code> tuples, and nothing is widened.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'By default TypeScript widens literals for mutability: <code>{ method: "GET" }</code> infers <code>{ method: string }</code>. <code>as const</code> reverses every part of that — each property becomes <code>readonly</code>, each string/number stays its literal type, and arrays become fixed-length <code>readonly</code> tuples. This makes the value a precise, immutable source of truth you can derive types from.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Widened by default versus pinned to literals with as const.', v: `const loose = { method: "GET", retries: 3 };
// type: { method: string; retries: number }

const exact = { method: "GET", retries: 3 } as const;
// type: { readonly method: "GET"; readonly retries: 3 }

const routes = ["home", "about", "contact"] as const;
// type: readonly ["home", "about", "contact"]

// Derive a literal union from the array:
type Route = (typeof routes)[number]; // "home" | "about" | "contact"` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Defining a constant set you derive a literal union from, with <code>(typeof arr)[number]</code>.',
        'Keeping a config or action object’s literal values precise so they fit literal-union parameters.',
        'Pairing with <code>satisfies</code> for an immutable value that is also checked against a contract.',
      ] },
      { t: 'warn', v: '<code>as const</code> makes the value deeply <code>readonly</code>, so passing it where a mutable type is expected is a type error — a <code>readonly</code> array does not satisfy a plain <code>T[]</code> parameter. It is also compile-time only; it does not freeze the object at runtime.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['satisfies', 'literal-types', 'ts-typeof', 'readonly-ts'],
  },
  {
    term: 'Declaration files',
    slug: 'declaration-files',
    aliases: ['.d.ts', 'ambient declarations', 'DefinitelyTyped'],
    categories: ['TypeScript', 'Tooling'],
    short: 'Type-only .d.ts files describing the shape of existing JavaScript.',
    blocks: [
      { t: 'p', v: 'A <strong>declaration file</strong> (<code>.d.ts</code>) describes the types of code without providing any implementation. It contains only type information — no runnable statements — so the compiler knows the shape of a JavaScript library, a global, or a non-code import.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Declaration files use <code>declare</code> to introduce <em>ambient</em> types — things that exist at runtime but were not written in TypeScript. The compiler emits a <code>.d.ts</code> alongside compiled output so consumers of your package get types, and it reads bundled or <code>@types</code> declarations to type third-party JavaScript. The community maintains DefinitelyTyped, the source of the <code>@types/*</code> packages.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'Ambient declarations for a global, a module, and a non-code import.', v: `// globals.d.ts — describe something that exists at runtime
declare const APP_VERSION: string;

declare function track(event: string): void;

// Type a module that ships no types of its own:
declare module "untyped-lib" {
  export function greet(name: string): string;
}

// Let TypeScript understand a non-code import:
declare module "*.svg" {
  const url: string;
  export default url;
}` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Publishing a library — ship <code>.d.ts</code> files so consumers get full typing.',
        'Typing third-party JavaScript that lacks its own types, via <code>@types/*</code> or a local declaration.',
        'Declaring global variables, ambient modules, and non-code imports (images, CSS modules, JSON).',
      ] },
      { t: 'warn', v: 'A declaration file is a <em>promise</em>, not a check — it asserts shapes the compiler trusts without verifying them against the real runtime code. If a <code>.d.ts</code> drifts out of sync with the library it describes, you get confidently wrong types and runtime errors the compiler never flagged.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['any-type', 'type-vs-interface', 'utility-types', 'ts-typeof'],
  },
  {
    term: 'Discriminated unions',
    slug: 'discriminated-union',
    aliases: ['tagged union', 'discriminated union', 'algebraic data type'],
    categories: ['TypeScript', 'Patterns'],
    short: 'A union whose members share a literal tag that the compiler narrows on.',
    blocks: [
      { t: 'p', v: 'A <strong>discriminated union</strong> (or tagged union) is a union of object types that all share a common property holding a distinct literal value — the <em>discriminant</em>. Checking that one property lets the compiler narrow the union to the exact member, unlocking that member’s specific fields safely.' },
      { t: 'h', v: 'How it works' },
      { t: 'p', v: 'Each member has the same key (often <code>kind</code> or <code>type</code>) set to a unique literal. A <code>switch</code> or <code>if</code> on that key narrows the value to the single matching member in each branch, so its variant-specific properties become accessible. Pairing this with a <code>never</code> assertion in the default branch gives you compile-time exhaustiveness.' },
      { t: 'h', v: 'Example' },
      { t: 'code', caption: 'A tagged union narrowed by its kind field, with an exhaustiveness check.', v: `type Result =
  | { status: "success"; data: string }
  | { status: "error"; message: string }
  | { status: "loading" };

function render(result: Result): string {
  switch (result.status) {
    case "success": return result.data;      // data is available here
    case "error":   return result.message;   // message is available here
    case "loading": return "...";
    default: {
      const exhaustive: never = result;       // errors if a case is missed
      return exhaustive;
    }
  }
}` },
      { t: 'h', v: 'When to use' },
      { t: 'ul', v: [
        'Modeling state machines — loading / success / error — where each state carries different data.',
        'Redux-style actions or events tagged by a <code>type</code> field.',
        'Any "one of several shapes" value where you want the compiler to enforce handling every case.',
      ] },
      { t: 'warn', v: 'The pattern only works if the discriminant is a <em>literal</em> type shared by every member — widen it to <code>string</code> (by forgetting <code>as const</code>, say) and narrowing silently stops. And without the <code>never</code> exhaustiveness check, adding a new variant compiles fine while quietly leaving branches unhandled.' },
    ],
    practice: [{ mode: 'quiz', label: 'MCQ quiz' }],
    see: ['union-types', 'literal-types', 'type-narrowing', 'never-type'],
  },
];
