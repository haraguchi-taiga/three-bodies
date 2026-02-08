# Design Document Template

---
**Purpose**: Provide sufficient detail to ensure implementation consistency across different implementers, preventing interpretation drift.

**Approach**:
- Include essential sections that directly inform implementation decisions
- Omit optional sections unless critical to preventing implementation errors
- Match detail level to feature complexity
- Use diagrams and tables over lengthy prose

**Warning**: Approaching 1000 lines indicates excessive feature complexity that may require design simplification.
---

> Sections may be reordered (e.g., surfacing Requirements Traceability earlier or moving Data Models nearer Architecture) when it improves clarity. Within each section, keep the flow **Summary → Scope → Decisions → Impacts/Risks** so reviewers can scan consistently.

## Overview 
本設計は、3体問題シミュレーションのUIにおけるレイアウト崩れの解消と、入力しやすさの向上を実現する。対象はブラウザ利用者であり、入力欄の理解・操作・エラー認識の負担を軽減することに焦点を当てる。影響範囲はUI層と表示ロジックであり、物理計算や描画エンジンへの変更は最小限に留める。

### Goals
- 画面サイズ変化に対して安定したレイアウトを維持する
- 入力欄の理解しやすさと操作効率を高める
- 推奨入力範囲を明示し、見えやすい条件を選びやすくする

### Non-Goals
- 物理エンジンや数値計算アルゴリズムの変更
- 外部ライブラリ導入やビルドパイプラインの追加
- サーバー連携やデータ永続化の追加

## Architecture

### Existing Architecture Analysis (if applicable)
- UIは`index.html`のCSSと`src/app/main.js`のDOM構築で形成される
- 入力検証は`src/validation/inputValidator.js`に分離され、UIは検証結果を表示する
- レイヤ分離（UI→制御→物理/描画/状態）を維持する必要がある

### Architecture Pattern & Boundary Map

```mermaid
graph TB
    User --> InputPanel
    InputPanel --> ValidationFeedback
    InputPanel --> RangeGuidance
    InputPanel --> SimulationController
    SimulationController --> StateStore
    SimulationController --> Renderer
    LayoutRules --> InputPanel
```

**Architecture Integration**:
- Selected pattern: 既存のUI層拡張（DOM構築と表示ルールの分離）
- Domain/feature boundaries: UI構築と表示ルールをUI層に閉じ、制御・物理・描画層への依存方向を維持
- Existing patterns preserved: ESM構成、UI層と制御層の分離、入力検証の独立
- New components rationale: 入力ガイダンスとエラー表示を責務分離し、保守性と可読性を高める
- Steering compliance: フレームワーク非依存・レイヤ分離を保持

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
|-------|------------------|-----------------|-------|
| Frontend / CLI | JavaScript (ES Modules) | UI生成・表示・入力操作 | 既存構成を維持 |
| Backend / Services | なし | 対象外 | 静的ホスティング前提 |
| Data / Storage | なし | 対象外 | 永続化なし |
| Messaging / Events | なし | 対象外 | 追加なし |
| Infrastructure / Runtime | Browser Runtime | 画面描画と入力 | Canvas 2D維持 |

## Requirements Traceability

| Requirement | Summary | Components | Interfaces | Flows |
|-------------|---------|------------|------------|-------|
| 1.1, 1.2 | 画面サイズ変化時のレイアウト維持 | LayoutRules, InputPanel | State | - |
| 1.3, 1.4 | 主要操作の可視性と余白維持 | LayoutRules, InputPanel | State | - |
| 2.1, 2.2 | ラベルとフォーカス可視化 | InputPanel, ValidationFeedback | State | - |
| 2.3, 2.4 | 入力順序とグルーピング | InputPanel | State | - |
| 3.1, 3.2, 3.3 | エラー表示と実行制御 | ValidationFeedback | Service, State | - |
| 4.1, 4.2, 4.3 | 入力と表示の同期 | InputPanel, ValidationFeedback | State | - |
| 5.1, 5.2, 5.3 | 推奨範囲の可視化 | RangeGuidance | State | - |

## Components and Interfaces

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies (P0/P1) | Contracts |
|-----------|--------------|--------|--------------|--------------------------|-----------|
| LayoutRules | UI | レイアウトの安定化と余白制御 | 1.1, 1.2, 1.3, 1.4 | InputPanel (P0) | State |
| InputPanel | UI | 入力欄構築と入力操作の統合 | 2.1, 2.3, 2.4, 4.1, 4.2, 4.3 | ValidationFeedback (P0), RangeGuidance (P1) | State |
| ValidationFeedback | UI | エラー表示と実行制御の同期 | 2.2, 3.1, 3.2, 3.3, 4.1 | InputPanel (P0) | Service, State |
| RangeGuidance | UI | 推奨範囲の提示 | 5.1, 5.2, 5.3 | InputPanel (P1) | State |

### UI

#### InputPanel

| Field | Detail |
|-------|--------|
| Intent | 入力欄構築・順序・グルーピングを統合する |
| Requirements | 2.1, 2.3, 2.4, 4.1, 4.2, 4.3 |
| Owner / Reviewers | - |

**Responsibilities & Constraints**
- 入力欄のラベル、並び、グルーピングを提供
- フォーカス移動の順序を一定に保つ
- UI層に閉じ、制御層や物理層の直接変更を避ける

**Dependencies**
- Inbound: LayoutRules — 余白と配置ルール (P0)
- Outbound: ValidationFeedback — エラー表示と制御 (P0)
- Outbound: RangeGuidance — 推奨範囲の表示 (P1)
- External: なし

**Contracts**: Service [ ] / API [ ] / Event [ ] / Batch [ ] / State [x]

##### State Management
- State model: `InputFieldState`, `InputGroupState` による入力UI状態
- Persistence & consistency: 永続化なし、表示状態はレンダリング時に再構成
- Concurrency strategy: 単一スレッドのDOM更新で競合なし

**Implementation Notes**
- Integration: `initApp`の`handleInput`と連携して表示状態を更新
- Validation: `ValidationFeedback`経由でエラー表示を同期
- Risks: DOM構築肥大化をUI補助関数で分割

#### ValidationFeedback

| Field | Detail |
|-------|--------|
| Intent | 入力エラーと実行制御の状態を一貫表示する |
| Requirements | 2.2, 3.1, 3.2, 3.3, 4.1 |
| Owner / Reviewers | - |

**Responsibilities & Constraints**
- エラーの対象入力を明示し、可視性を確保
- `canStart`に従って実行開始ボタンを制御
- 入力が有効になったら即時更新する

**Dependencies**
- Inbound: InputPanel — 入力状態 (P0)
- Outbound: なし
- External: なし

**Contracts**: Service [x] / API [ ] / Event [ ] / Batch [ ] / State [x]

##### Service Interface
```typescript
interface ValidationFeedbackService {
  updateViewModel(input: ValidationResult): ValidationViewModel;
}

type ValidationError = {
  field: string;
  message: string;
};

type ValidationResult =
  | { ok: true; value: unknown }
  | { ok: false; error: ValidationError[] };

type ValidationViewModel = {
  errors: ValidationError[];
  canStart: boolean;
};
```
- Preconditions: `ValidationResult` が入力検証の結果であること
- Postconditions: `errors` と `canStart` が結果に一致する
- Invariants: `ok === true` のとき `errors` は空配列

##### State Management
- State model: `ValidationViewModel`
- Persistence & consistency: UI内の一時状態
- Concurrency strategy: 逐次更新

**Implementation Notes**
- Integration: 既存`applyValidationToViewModel`と整合させる
- Validation: `ValidationError`のフィールド名をUIラベルと対応付け
- Risks: エラー表示の過密化を避ける

#### RangeGuidance

| Field | Detail |
|-------|--------|
| Intent | 推奨入力範囲を表示し、見えやすい条件を示す |
| Requirements | 5.1, 5.2, 5.3 |
| Owner / Reviewers | - |

**Responsibilities & Constraints**
- 質量・初期位置・初速度の推奨範囲を明示
- フォーカス時に対象パラメータの範囲を強調
- 表示のみを担い、検証ロジックは既存に委譲

**Dependencies**
- Inbound: InputPanel — フォーカス情報 (P1)
- Outbound: なし
- External: なし

**Contracts**: Service [ ] / API [ ] / Event [ ] / Batch [ ] / State [x]

##### State Management
- State model: `InputRangeHint` と表示対象パラメータ
- Persistence & consistency: UI内の一時状態
- Concurrency strategy: フォーカスイベントに同期

**Implementation Notes**
- Integration: 推奨範囲はUI定数として共有
- Validation: 推奨範囲の単位と表記を統一
- Risks: 範囲が広すぎる場合は補足テキストで明示

## Data Models

### Domain Model
- InputFieldState: 入力値、ラベル、単位、フォーカス状態
- InputRangeHint: パラメータ種別、最小値、最大値、補足メッセージ
- ValidationViewModel: エラー配列、実行可否

### Logical Data Model
- UI内の表示状態のみを扱い、永続化対象はない

### Data Contracts & Integration
- APIやイベント連携は追加しない

## Error Handling

### Error Strategy
- 入力検証エラーはフィールド単位で可視化し、即時更新する
- 入力が無効な場合は実行開始を抑止する

### Error Categories and Responses
- User Errors: 無効値 → 該当フィールドの明示表示
- Business Logic Errors: 入力条件違反 → 推奨範囲と併記

### Monitoring
- 追加の監視は行わず、UI内の状態で把握する

## Testing Strategy

### Unit Tests
- 入力欄の順序とグルーピングの保持
- 推奨範囲表示のフォーカス切替
- エラービューの更新条件

### Integration Tests
- 画面幅変更時のレイアウト維持
- 無効入力時の実行開始抑止
- リセット時の入力欄と表示の同期

### E2E/UI Tests (if applicable)
- 主要入力フロー（入力→開始→停止）
- 推奨範囲の表示確認
- エラー表示と解除の確認

## Optional Sections (include when relevant)

### Performance & Scalability
- UI更新はDOM操作に限定し、レンダリング負荷を最小化する
