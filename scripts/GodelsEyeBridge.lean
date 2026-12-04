import Mathlib

theorem ge_cota_doble (x M : ℝ) (h : x ≤ M) : x + x ≤ M + M := by
  trace_state
  exact add_le_add h h

#print ge_cota_doble
#print axioms ge_cota_doble
