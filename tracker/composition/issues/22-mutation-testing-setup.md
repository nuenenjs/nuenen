# Mutation-testing setup

Type: prototype
Status: open
Blocked by: 21

## Question

StrykerJS mutation-tests under Vitest Browser Mode (Lars, against its docs; his `stryker-playwright-runner`
repository verified it), and lz-node-test provides a runner for `node:test`. Given the test runner chosen, how is
StrykerJS set up for the packages: runner, plugins, mutators, the `mutate` target in Nx, and its run time on a spike
package?
