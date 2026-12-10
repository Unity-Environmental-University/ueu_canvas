/**
 * A minimal stand-in for the `assert` package. Every call site in this repository, and in its consumers, only
 * uses the default export as `assert(value, message?)`. The npm package (and the `util`, `object-keys`, etc. it
 * pulls in) was about 1 MB of source in each consumer bundle for that one behaviour.
 */
export class AssertionError extends Error {
  code = "ERR_ASSERTION";

  constructor(message?: string | Error) {
    super(message instanceof Error ? message.message : (message ?? "The expression evaluated to a falsy value"));
    this.name = "AssertionError";
  }
}

export default function assert(value: unknown, message?: string | Error): asserts value {
  if (value) return;
  if (message instanceof Error) throw message;
  throw new AssertionError(message);
}
