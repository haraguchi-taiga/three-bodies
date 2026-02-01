# Research & Design Decisions

---
**Purpose**: Capture discovery findings, architectural investigations, and rationale that inform the technical design.

**Usage**:
- Log research activities and outcomes during the discovery phase.
- Document design decision trade-offs that are too detailed for `design.md`.
- Provide references and evidence for future audits or reuse.
---

## Summary
- **Feature**: `three-body-simulator`
- **Discovery Scope**: New Feature
- **Key Findings**:
  - ブラウザ標準の`requestAnimationFrame`は描画タイミングに同期し、タブ非表示時に停止するため、時間管理と停止挙動の前提になる。
  - Canvas 2D APIは2次元描画の標準インターフェースで、静的ホスティングの前提と整合する。
  - 3体問題の数値積分は長時間安定性が重要であり、幾何学的（シンプレクティック）積分やVerlet系手法が適する。

## Research Log

### requestAnimationFrame の挙動
- **Context**: シミュレーションの描画更新と時間刻みをどのAPIに同期させるか。
- **Sources Consulted**: MDN requestAnimationFrame
- **Findings**:
  - `requestAnimationFrame`は次回再描画前にコールバックを呼び、リフレッシュレートに同期する。
  - 背景タブでは停止されるため、経過時間の扱いを明示的に制御する必要がある。
- **Implications**:
  - ループ制御はrAFベースとし、停止時の時間積算・復帰時の大きなdtを抑制する設計が必要。

### Canvas 2D API の適用性
- **Context**: 2次元平面の可視化に必要な標準描画機能の選定。
- **Sources Consulted**: MDN CanvasRenderingContext2D
- **Findings**:
  - Canvas 2Dは標準的な2次元描画コンテキストであり、図形・軌跡・文字描画が可能。
- **Implications**:
  - 追加ライブラリなしで静的ホスティング要件を満たす描画が可能。

### 数値積分の安定性
- **Context**: 3体問題の長時間安定性を確保する数値積分手法の選定。
- **Sources Consulted**: Springerオープンアクセスの幾何学的積分レビュー、Verlet integration (Wikipedia)
- **Findings**:
  - シンプレクティック積分は長時間での保存量の誤差が有界になる性質が示される。
  - Verlet系手法は力学系の軌道計算で広く使われ、安定性特性が知られている。
- **Implications**:
  - 物理コアではシンプレクティック系（Velocity Verlet）を採用し、固定dtで計算する方針が妥当。

## Architecture Pattern Evaluation

| Option | Description | Strengths | Risks / Limitations | Notes |
|--------|-------------|-----------|---------------------|-------|
| レイヤード（UI/制御/物理/描画） | UIと物理計算を分離 | 見通しが良い、責務が明確 | 依存方向の維持が必要 | 小規模でも保守性が高い |
| 関数型コア + 命令型シェル | 物理計算を純粋関数化 | テスト容易性、再利用性 | API設計が重要 | 物理計算の品質確保に有効 |

## Design Decisions

### Decision: 物理コアにVelocity Verletを採用（ニュートン重力）
- **Context**: ニュートン重力を前提とし、長時間の数値安定性と計算コストのバランスが必要。
- **Alternatives Considered**:
  1. 前進オイラー — 実装が簡単だが誤差が大きい
  2. 4次Runge-Kutta — 精度は高いが計算コストが増える
- **Selected Approach**: ニュートン重力を前提にVelocity Verlet（シンプレクティック系）を採用し、固定dtで運用する。
- **Rationale**: 長時間安定性が期待でき、計算コストが低い。
- **Trade-offs**: 高精度が必要な場合はdt縮小が必要。
- **Follow-up**: dt既定値と入力範囲の妥当性を実装時に検証。

### Decision: 描画更新はrequestAnimationFrameに同期（物理は固定dt）
- **Context**: ブラウザの描画タイミングに同期する更新方法が必要。
- **Alternatives Considered**:
  1. setInterval — 背景タブでの負荷や描画タイミングのずれが起こりやすい
  2. Web Workers + OffscreenCanvas — 構成が複雑化
- **Selected Approach**: rAFで描画を同期し、物理計算は固定dtで累積時間からステップ数を決定する。
- **Rationale**: ブラウザ標準で描画同期が可能。
- **Trade-offs**: 背景タブ時の停止に合わせた状態管理が必要。
- **Follow-up**: 最大dtのクランプ値を検証。

## Risks & Mitigations
- 数値不安定 — dt上限・入力範囲の制約と検証テストを用意
- 入力ミスによる発散 — バリデーションとエラー表示で早期検知
- 低スペック端末での描画負荷 — 表示更新頻度の調整と計算負荷の計測

## References
- [MDN: Window.requestAnimationFrame()](https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame)
- [MDN: CanvasRenderingContext2D](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D)
- [A review of some geometric integrators (2018)](https://link.springer.com/article/10.1186/s40323-018-0110-y)
- [Verlet integration](https://en.wikipedia.org/wiki/Verlet_integration)
