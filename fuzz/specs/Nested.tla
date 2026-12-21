---- MODULE Nested ----
EXTENDS Integers
VARIABLE x
Init == x = {[f \in {[i \in {1} |-> i]} |-> 1]}
Next == UNCHANGED x
Inv == TRUE
====
