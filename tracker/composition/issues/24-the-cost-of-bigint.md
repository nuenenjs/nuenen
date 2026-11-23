# The cost of `bigint`

Type: prototype
Status: open
Blocked by: 21

## Question

Verified code computes in `bigint`, and the spec lists its speed against `number` as unmeasured. What does `bigint`
cost against `number` for the integer algorithms the subset first proves, in Node.js 26 and in a browser, and does it
change the number model or the verifiable subset?
