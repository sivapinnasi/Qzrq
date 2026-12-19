# qzrq — Python SDK & CLI

Official Python SDK and CLI for **QZRQ — Independent Quantum Software Development Environment (QSDE)**.

## Installation

```bash
pip install qzrq
```

## Quickstart

```python
from qzrq import QZRQ

client = QZRQ()
qc = client.circuit(2).h(0).cx(0, 1).measure_all()
print(qc.to_qasm())
```
