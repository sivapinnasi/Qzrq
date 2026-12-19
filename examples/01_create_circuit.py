"""Example 01: Create and validate a Bell-state circuit (no hardware submission)."""
from qzrq import QZRQ

client = QZRQ()
qc = client.circuit(2).h(0).cx(0, 1).measure_all()
validation = client.validate(qc)

print("Valid:", validation.success)
print(qc.to_qasm())
