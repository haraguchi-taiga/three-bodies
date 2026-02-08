# Research & Design Decisions Template

---
**Purpose**: Capture discovery findings, architectural investigations, and rationale that inform the technical design.

**Usage**:
- Log research activities and outcomes during the discovery phase.
- Document design decision trade-offs that are too detailed for `design.md`.
- Provide references and evidence for future audits or reuse.
---

## Summary
- **Feature**: `ui-improvement`
- **Discovery Scope**: Extension
- **Key Findings**:
  - UIは`index.html`のCSSと`src/app/main.js`のDOM組み立てで構成され、既存のUI層に拡張余地がある
  - 入力検証は`src/validation/inputValidator.js`で完結し、エラー表示のUI連携を追加しても依存方向を維持できる
  - 新規ライブラリ導入は不要で、静的ホスティング前提のまま改善できる

## Research Log

### 既存UI構成の確認
- **Context**: レイアウト崩れと入力しやすさ改善の影響範囲を把握するため
- **Sources Consulted**: `index.html`, `src/app/main.js`, `src/ui/controlPanel.js`
- **Findings**:
  - 主要レイアウトはCSS Gridと固定高さのキャンバスに依存している
  - 入力UIは`main.js`で直接DOMを構築しており、UI層に集約可能
- **Implications**: レイアウト改善はCSSとUI生成ロジックの分離で実現可能

### 入力検証との連携
- **Context**: エラーの視認性と実行制御の一貫性を高めるため
- **Sources Consulted**: `src/validation/inputValidator.js`, `src/app/bootstrap.js`
- **Findings**:
  - 検証結果は`viewModel`に反映され、`canStart`の制御が既に存在する
- **Implications**: エラー表示と入力ガイダンスは`viewModel`拡張で扱える

## Architecture Pattern Evaluation

| Option | Description | Strengths | Risks / Limitations | Notes |
|--------|-------------|-----------|---------------------|-------|
| 現行のDOM直書き維持 | `main.js`にUI生成を集約したまま改善 | 変更範囲が小さい | UI責務が肥大化し再利用性が低い | 既存構造と整合するが可読性に課題 |
| UI補助モジュール追加 | UI構築と表示ルールをUI層で分離 | 責務分離と保守性向上 | 追加ファイルの増加 | レイヤ分離方針と整合 |

## Design Decisions

### Decision: UI構築をUI層の補助コンポーネントに分離
- **Context**: レイアウトと入力ガイダンスの改善を安全に行うため
- **Alternatives Considered**:
  1. `main.js`のまま拡張
  2. UI補助モジュールを追加
- **Selected Approach**: UI層に補助コンポーネントを追加し、構築・配置・ガイダンスを分離する
- **Rationale**: レイヤ分離を維持しつつ、レイアウトと入力性改善を局所化できる
- **Trade-offs**: 追加ファイルの管理コストが増える
- **Follow-up**: UI構築APIの粒度と責務境界を実装時に精査

### Decision: 推奨入力範囲はUIで明示し、検証ロジックは既存のバリデーションに委譲
- **Context**: 入力のしやすさと誤入力の気づきを両立したい
- **Alternatives Considered**:
  1. UIだけで範囲を表示
  2. UIに加えてバリデーションでガード
- **Selected Approach**: UIで推奨範囲を提示し、検証は既存バリデーションに連携
- **Rationale**: 実行制御の一貫性を保ちつつ、UIで学習可能性を高める
- **Trade-offs**: 推奨範囲の定義がUIに残る
- **Follow-up**: 推奨範囲の定義方法を定数化し、テストで可視化

## Risks & Mitigations
- レスポンシブ対応不足による表示崩れ再発 — 主要ブレークポイントのUIテストを追加
- 入力ガイダンスの過剰表示 — フォーカス時に限定して表示
- UI構築の責務増大 — UI層の補助モジュールで分割

## References
- `index.html` — レイアウトとCSSの現状確認
- `src/app/main.js` — UI構築と入力処理
- `src/validation/inputValidator.js` — 入力検証ルール
