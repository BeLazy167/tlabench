---------------------------- MODULE Deadlock ----------------------------
(* Two processes take two locks in opposite order. After each has taken   *)
(* its first lock, neither can move: a deadlock two steps from Init.       *)
EXTENDS Naturals
VARIABLES owner, pc

Procs == {1, 2}
Locks == {1, 2}
First(p) == p
Second(p) == 3 - p

Init == /\ owner = [l \in Locks |-> 0]
        /\ pc = [p \in Procs |-> "start"]

TakeFirst(p) == /\ pc[p] = "start"
                /\ owner[First(p)] = 0
                /\ owner' = [owner EXCEPT ![First(p)] = p]
                /\ pc' = [pc EXCEPT ![p] = "one"]

TakeSecond(p) == /\ pc[p] = "one"
                 /\ owner[Second(p)] = 0
                 /\ owner' = [owner EXCEPT ![Second(p)] = p]
                 /\ pc' = [pc EXCEPT ![p] = "both"]

Release(p) == /\ pc[p] = "both"
              /\ owner' = [l \in Locks |-> IF owner[l] = p THEN 0 ELSE owner[l]]
              /\ pc' = [pc EXCEPT ![p] = "start"]

Next == \E p \in Procs : TakeFirst(p) \/ TakeSecond(p) \/ Release(p)

Spec == Init /\ [][Next]_<<owner, pc>>

TypeOK == /\ owner \in [Locks -> {0, 1, 2}]
          /\ pc \in [Procs -> {"start", "one", "both"}]
=============================================================================
