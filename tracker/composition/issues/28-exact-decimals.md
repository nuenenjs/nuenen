# Exact decimals

Type: grilling
Status: open
Blocked by: the first slice of [the spec](../spec.md), shipped

## Question

The number model (ticket 9, "The number model") has `bigint` as the integer, `number` through a checked conversion,
and no floating point in the first slice, so the subset cannot express exact decimal fractions such as money. Should
the packages gain an exact decimal type after the first slice, and in what shape: unbounded (a `bigint` coefficient
with a scale) or bounded as Douglas Crockford's DEC64 is? How do division, rounding and overflow appear in the
calculus: as proof obligations, as checked failures at run time, or both?

Opened by Lars, 2026-11-23, answering Claude's proposal after asking "How would Douglas Crockford's DEC64 fit our
packages an the oracle?": "2: OK".

## What is known

- DEC64 (web, fetched 2026-11-23, [crockford.com/dec64.html](https://www.crockford.com/dec64.html),
  [github.com/douglascrockford/DEC64](https://github.com/douglascrockford/DEC64)): a 64-bit value of a 56-bit
  coefficient and an 8-bit exponent, coefficient x 10^exponent; integers exact up to about 3.6 x 10^16; division by
  zero and results too large give `nan`, which propagates. Public domain, x64 and ARM64 assembly with C; no JavaScript
  implementation on npm (`dec64` is a 0.0.0 placeholder). The page states no rounding rule.
- Oracle consults of 2026-11-23, condensed in the main checkout's `.scratch/research/oracle-dec64-2026-11-23.md`
  (git-ignored):
  - _A Discipline of Programming_ Ch.26: a finite machine must refuse explicitly when its capacity runs out; a special
    result value is not discussed. Its programs use integers and booleans only, dividing only where exact. Stated.
    That a propagating `nan` fails the test once a guard compares against it, and that unreported rounding is the
    rejected case, is the oracle's inference.
  - _Notes on Data Structuring_: real is the machine's floating point, taken as primitive and never axiomatised; choose
    a representation by the cost of its operations; failures are undefined, ruled out, checked or end the run, never a
    propagating value. Stated.
  - _Hints on Programming Language Design_: silent on number formats. §2 and §3.2 want errors caught early and cheaply,
    with checks on in production; §11 warns against almost-right results and automatic coercion between kinds of
    number; §6 favours user-defined representations behind existing operators. Stated. That a decimal type fits as an
    opt-in type beside `bigint` is the oracle's inference.
- Claude's reading: the shape that fits the sources is an opt-in exact decimal beside `bigint`, a `bigint` coefficient
  with a scale; addition, subtraction and multiplication stay exact, and division or a bound throws where exactness is
  lost. DEC64 would be one representation of it that must signal whenever it cannot match the exact value.
- Curation, when this ticket is claimed: the store holds no source on decimal arithmetic or rounding rules. DEC64's
  page and repository are public, for the `oracle-curator`; Crockford's _How JavaScript Works_ (2018) would need a copy
  from Lars.
