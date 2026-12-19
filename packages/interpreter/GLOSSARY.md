# @nuenen/interpreter

The words of the package that runs program values and chooses among true guards. What it reports is an experiment
over the runs it tried, never a proof.

## Running

**Strategy**:
The rule by which the interpreter chooses which command runs when several guards are true: uniform, many seeds,
adversarial or exhaustive.
_Avoid_: scheduler

**Run**:
One execution of a program value from a start state, with its **outcome**, its final state and the number of steps it
took.

**Outcome**:
How a **run** ended: terminated, aborted, failed or at the **step limit**.

**Failure**:
The record an aborted or failed **run** carries: its kind, a message and where in the program it happened.

**Step limit**:
The number of steps after which a **run** stops before starting another loop iteration.

**Report**:
What one call of the interpreter returns: the **strategy**, the seeds it drew and its **runs**, always marked bounded.
