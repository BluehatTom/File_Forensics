# Audit and revised architecture

The current checkout contains a browser UI, worker-based ZIP/PDF extraction, raw-asset exports, SHA-256 hashes and nine synthetic tests. No reference database or controlled Office/AI reference collection was found in this repository. Existing source and sample files are retained. No supplied student case files are present.

The new deterministic component analyzer runs after extraction. Rules are independently maintained in knowledge/rules.json and copied into exported forensic findings. Raw XML remains unchanged. The UI exposes observations and source documentation in an expandable technical view. No probability score or automatic AI attribution is produced.

First increment: serialization profiles, worksheet formula/cache and construction inventories, chart inventories, and byte-level component comparison. Experimental samples are not native Office baselines. Walnut Exporter and ChatGPT associations in the supplied case description remain case-reported hypotheses until original files and provenance are independently verified.

Remaining: controlled version/type-matched baselines, complete namespace-aware OOXML validation, formula evaluation, detailed PPTX semantic counts, reference provenance registry and large-batch scheduling.
