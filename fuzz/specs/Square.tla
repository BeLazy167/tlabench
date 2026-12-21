---- MODULE Square ----
EXTENDS Integers
VARIABLE x
Init == x = 0
Next == x < 5 /\ x' = x + 1
Inv == x * x < 10
====
