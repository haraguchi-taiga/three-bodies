# Design Document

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
本機能は、ブラウザで静的にホスト可能な3体問題シミュレーションを提供し、ユーザーが初期位置と質量を入力して2次元平面上の挙動を可視化できるようにする。描画はブラウザ標準APIで行い、サーバー依存のないクライアント完結構成とする。

対象ユーザーは学習者および一般ユーザーであり、入力→実行→停止/リセット→可視化のループを通じて挙動を理解する。アプリ読み込み直後に操作可能であること、入力の妥当性とエラー表示を明確にすることが主要な体験要件となる。

### Goals
- ユーザーが3体の初期位置と質量を入力できる
- シミュレーションの開始・停止・リセットを安定して制御できる
- 2次元平面の運動を明確に可視化できる
- 静的ホスティング環境で完結して動作する

### Non-Goals
- 3次元シミュレーションや高度な物理モデルの提供
- サーバー同期、永続化、ユーザー管理
- 高度な解析機能や保存・共有機能

## Architecture

### Existing Architecture Analysis (if applicable)
新規機能のため既存アーキテクチャはなし。

### Architecture Pattern & Boundary Map
**Summary**: UIとシミュレーションコアを分離したレイヤード構成とし、物理計算は関数型コアとして独立させる。

**Scope**: 入力・制御・状態・物理・描画の責務分離。

**Decisions**:
- 選択パターン: レイヤード + 関数型コア/命令型シェル
- 境界: UI層は入力と表示、制御層は状態遷移、物理層は計算、描画層はCanvas更新
- 新規コンポーネント: SimulationController, PhysicsEngine, Renderer, SimulationStateStore, InputValidator

**Impacts/Risks**:
- 依存方向を守らないとUIと物理が密結合になるため、契約を明示する。

```mermaid
graph TB
    User --> UI
    UI --> InputValidator
    UI --> SimulationController
    SimulationController --> SimulationStateStore
    SimulationController --> PhysicsEngine
    SimulationController --> Renderer
    Renderer --> Canvas2D
    SimulationStateStore --> Renderer
```

### Technology Stack

| Layer | Choice / Version | Role in Feature | Notes |
|-------|------------------|-----------------|-------|
| Frontend / CLI | HTML5 + CSS + ES2022 Modules | UIと実行制御 | フレームワーク非依存で静的配信に適合 |
| Backend / Services | なし | すべてクライアント内で完結 | サーバー機能は非対象 |
| Data / Storage | インメモリ状態管理 | シミュレーション状態保持 | 永続化なし |
| Messaging / Events | なし | 非対象 | 追加イベント基盤なし |
| Infrastructure / Runtime | ブラウザ実行環境 | Canvas 2D / rAF | 標準APIのみ使用 |

## System Flows

### シミュレーション開始から描画更新
```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Controller
    participant Store
    participant Engine
    participant Renderer
    User->>UI: 入力と開始操作
    UI->>Controller: start
    Controller->>Store: 初期状態をセット
    loop 每フレーム
        Controller->>Engine: step
        Engine->>Store: 新状態を保存
        Controller->>Renderer: render
    end
    User->>UI: 停止操作
    UI->>Controller: stop
```

**Decisions**:
- 描画更新は`requestAnimationFrame`に同期する。
- 物理計算は固定dtで行い、フレーム間の経過時間は累積して必要回数分stepを実行する。

**Impacts/Risks**:
- 背景タブの停止によりdtが大きくなるため、上限クランプを設ける。

## Requirements Traceability

| Requirement | Summary | Components | Interfaces | Flows |
|-------------|---------|------------|------------|-------|
| 1.1 | 初期位置入力 | ControlPanel, InputValidator, SimulationStateStore | InputValidatorService, SimulationStateStore | - |
| 1.2 | 入力取り込み | ControlPanel, InputValidator, SimulationController | InputValidatorService, SimulationControllerService | - |
| 1.3 | 位置入力エラー表示 | ControlPanel, InputValidator | InputValidatorService | - |
| 1.4 | 無効入力時は開始不可 | ControlPanel, InputValidator, SimulationController | InputValidatorService, SimulationControllerService | - |
| 2.1 | 開始操作 | SimulationController, TimeSource | SimulationControllerService | Start flow |
| 2.2 | 停止操作 | SimulationController, TimeSource | SimulationControllerService | Start flow |
| 2.3 | リセット操作 | SimulationController, SimulationStateStore | SimulationControllerService | - |
| 2.4 | 実行中の時間更新 | SimulationStateStore | SimulationStateStore | Start flow |
| 3.1 | 位置表示 | Renderer, CanvasView | RendererService | Start flow |
| 3.2 | 表示更新 | Renderer, CanvasView | RendererService | Start flow |
| 3.3 | シミュレーション領域表示 | Renderer, CanvasView | RendererService | - |
| 3.4 | 表示不可の通知 | Renderer, ControlPanel | RendererService | - |
| 4.1 | ブラウザ動作 | AppShell | - | - |
| 4.2 | 静的ホスティング対応 | AppShell | - | - |
| 4.3 | 読み込み時に操作可能 | AppShell, SimulationStateStore | SimulationStateStore | - |
| 5.1 | 質量入力 | ControlPanel, InputValidator, SimulationStateStore | InputValidatorService, SimulationStateStore | - |
| 5.2 | 質量更新取り込み | ControlPanel, InputValidator, SimulationController | InputValidatorService, SimulationControllerService | - |
| 5.3 | 質量入力エラー表示 | ControlPanel, InputValidator | InputValidatorService | - |
| 5.4 | 無効質量時は開始不可 | ControlPanel, InputValidator, SimulationController | InputValidatorService, SimulationControllerService | - |
| 6.1 | 2次元座標系 | PhysicsEngine | PhysicsEngineService | Start flow |
| 6.2 | 2次元表現 | Renderer | RendererService | Start flow |
| 6.3 | 3次元要求時の通知 | ControlPanel, InputValidator | InputValidatorService | - |

## Components and Interfaces

| Component | Domain/Layer | Intent | Req Coverage | Key Dependencies (P0/P1) | Contracts |
|-----------|--------------|--------|--------------|--------------------------|-----------|
| AppShell | UI | 初期化と静的配信前提の起動 | 4.1, 4.2, 4.3 | SimulationStateStore (P1) | State |
| ControlPanel | UI | 入力と操作ボタンの提供 | 1.1-1.4, 2.1-2.3, 5.1-5.4, 6.3 | InputValidator (P0), SimulationController (P0) | Service |
| CanvasView | UI | 描画キャンバスの表示 | 3.1-3.3, 6.2 | Renderer (P0) | Service |
| InputValidator | Logic | 入力検証とエラー生成 | 1.3, 1.4, 5.3, 5.4, 6.3 | - | Service |
| SimulationController | Logic | 実行制御と更新ループ | 2.1-2.4 | PhysicsEngine (P0), SimulationStateStore (P0), Renderer (P0) | Service |
| SimulationStateStore | State | 状態保持と通知 | 1.1, 2.3, 2.4, 3.1, 4.3, 5.1 | - | State |
| PhysicsEngine | Physics | 2次元の数値積分 | 6.1 | SimulationStateStore (P1) | Service |
| Renderer | Rendering | Canvas描画更新 | 3.1-3.4, 6.2 | SimulationStateStore (P0) | Service |

### UI Layer

#### AppShell

| Field | Detail |
|-------|--------|
| Intent | 初期化と起動時の操作可能状態を保証する |
| Requirements | 4.1, 4.2, 4.3 |

**Responsibilities & Constraints**
- アプリ起動時にUIを即時表示し、入力操作可能な状態にする
- サーバー依存の初期化を行わない

**Dependencies**
- Inbound: User — 起動と操作 (P0)
- Outbound: SimulationStateStore — 初期状態の取得 (P1)

**Contracts**: State [x]

**Implementation Notes**
- Integration: 起動時に初期状態を読み込む
- Validation: なし
- Risks: 初期状態未設定の扱い

#### ControlPanel / CanvasView

| Field | Detail |
|-------|--------|
| Intent | 入力操作および描画キャンバスを提供 |
| Requirements | 1.1-1.4, 2.1-2.3, 3.1-3.3, 5.1-5.4, 6.3 |

**Implementation Notes**
- Integration: InputValidatorとSimulationControllerの呼び出しに徹する
- Validation: UIはInputValidator結果を表示
- Risks: 表示更新の同期ズレ

### Logic Layer

#### InputValidator

| Field | Detail |
|-------|--------|
| Intent | 入力値の検証とエラーの一元化 |
| Requirements | 1.3, 1.4, 5.3, 5.4, 6.3 |

**Responsibilities & Constraints**
- 3体の位置と質量入力を検証する
- 2次元入力のみを許可する
- エラーはユーザーが修正可能な形で返す

**Dependencies**
- Inbound: ControlPanel — 入力検証要求 (P0)
- Outbound: なし

**Contracts**: Service [x]

##### Service Interface
```typescript
type BodyId = 'A' | 'B' | 'C';

type Vector2 = {
  x: number;
  y: number;
};

type BodyInput = {
  id: BodyId;
  mass: number;
  position: Vector2;
  velocity: Vector2;
};

type InputPayload = {
  bodies: [BodyInput, BodyInput, BodyInput];
};

type ValidationError = {
  field: string;
  message: string;
};

type Ok<T> = { ok: true; value: T };

type Err<E> = { ok: false; error: E };

type Result<T, E> = Ok<T> | Err<E>;

interface InputValidatorService {
  validate(payload: InputPayload): Result<InputPayload, ValidationError[]>;
}
```
- Preconditions: 入力は3体分の構造を持つ
- Postconditions: 妥当なら同一構造を返し、不正ならエラー配列を返す
- Invariants: 2次元の座標系のみ

##### State Management
- State model: 検証結果のみ
- Persistence & consistency: 永続化なし
- Concurrency strategy: 同期実行

**Implementation Notes**
- Integration: UIにエラーを返す
- Validation: 空値、非数値、負値質量を検出
- Risks: 表示エラーの粒度不足

#### SimulationController

| Field | Detail |
|-------|--------|
| Intent | シミュレーションの開始・停止・リセットを制御 |
| Requirements | 2.1, 2.2, 2.3, 2.4 |

**Responsibilities & Constraints**
- ループの開始・停止を管理する
- 固定dtの物理ステップを前提に、経過時間を累積して複数stepを実行する
- 状態更新と描画更新の順序を保証する

**Dependencies**
- Inbound: ControlPanel — 開始/停止/リセット要求 (P0)
- Outbound: PhysicsEngine — 1ステップ計算 (P0)
- Outbound: SimulationStateStore — 状態更新 (P0)
- Outbound: Renderer — 描画更新 (P0)

**Contracts**: Service [x]

##### Service Interface
```typescript
type SimulationState = {
  bodies: BodyInput[];
  timeSeconds: number;
  isRunning: boolean;
};

type SimulationError = {
  code: 'INVALID_INPUT' | 'NOT_READY' | 'RENDER_FAILED';
  message: string;
};

interface SimulationControllerService {
  start(initial: SimulationState): Result<void, SimulationError>;
  stop(): void;
  reset(initial: SimulationState): void;
}
```
- Preconditions: 入力検証済みの初期状態
- Postconditions: 実行状態が更新され、描画がトリガーされる
- Invariants: 実行中は時間が単調増加

##### State Management
- State model: 実行フラグと経過時間
- Persistence & consistency: インメモリ
- Concurrency strategy: rAF単一ループ

**Implementation Notes**
- Integration: rAFでのループ起動
- Validation: start呼び出し前に検証済みであることを前提
- Risks: 背景タブでの大きなdt

### Physics Layer

#### PhysicsEngine

| Field | Detail |
|-------|--------|
| Intent | 2次元の重力相互作用を数値的に更新 |
| Requirements | 6.1 |

**Responsibilities & Constraints**
- 2次元座標系でのみ計算する
- 固定dtによる速度・位置更新を行う
- 物理モデルはニュートン重力を前提とする

**Dependencies**
- Inbound: SimulationController — step要求 (P0)
- Outbound: SimulationStateStore — 次状態の保存 (P1)

**Contracts**: Service [x]

##### Service Interface
```typescript
type StepInput = {
  bodies: BodyInput[];
  dtSeconds: number;
};

type StepOutput = {
  bodies: BodyInput[];
};

interface PhysicsEngineService {
  step(input: StepInput): Result<StepOutput, SimulationError>;
}
```
- Preconditions: 2次元の入力のみ
- Postconditions: 次の時刻の位置と速度を返す
- Invariants: 体数は常に3

**Implementation Notes**
- Integration: Velocity Verletの採用
- Validation: dtの上限を保証
- Risks: 物理モデルの前提未確定

### Rendering Layer

#### Renderer

| Field | Detail |
|-------|--------|
| Intent | 2次元平面上に位置と軌跡を描画 |
| Requirements | 3.1, 3.2, 3.3, 3.4, 6.2 |

**Responsibilities & Constraints**
- Canvas 2Dに位置を描画する
- 描画不能時はエラー通知を返す

**Dependencies**
- Inbound: SimulationController — render要求 (P0)
- Outbound: CanvasView — 描画先 (P0)
- External: Canvas 2D API — 描画 (P0)

**Contracts**: Service [x]

##### Service Interface
```typescript
type RenderInput = {
  bodies: BodyInput[];
  timeSeconds: number;
};

interface RendererService {
  render(input: RenderInput): Result<void, SimulationError>;
}
```
- Preconditions: Canvasが利用可能
- Postconditions: 画面が更新される
- Invariants: 2次元のみを描画

##### State Management
- State model: 描画バッファ
- Persistence & consistency: 再描画のみ
- Concurrency strategy: rAF同期

**Implementation Notes**
- Integration: CanvasViewの描画コンテキストを利用
- Validation: コンテキスト取得失敗時はエラーを返す
- Risks: 端末性能による描画遅延

### State Layer

#### SimulationStateStore

| Field | Detail |
|-------|--------|
| Intent | シミュレーション状態の一元管理 |
| Requirements | 1.1, 2.3, 2.4, 3.1, 4.3, 5.1 |

**Responsibilities & Constraints**
- 現在の3体状態、経過時間、実行フラグを保持する
- 状態参照は読み取り専用で公開する

**Dependencies**
- Inbound: SimulationController — 状態更新 (P0)
- Inbound: AppShell — 初期状態参照 (P1)
- Outbound: Renderer — 描画用参照 (P0)

**Contracts**: State [x]

##### State Management
- State model: `SimulationState`
- Persistence & consistency: インメモリのみ
- Concurrency strategy: 単一更新元

**Implementation Notes**
- Integration: 読み取り専用の取得APIを提供
- Validation: 状態更新はController経由のみ
- Risks: 参照更新のタイミング差

## Data Models

### Domain Model
- Aggregate: Simulation
- Entities: Body
- Value Objects: Vector2, Mass
- Invariants: 体数は常に3、座標は2次元、質量は正数

### Logical Data Model

**Structure Definition**:
- SimulationState: bodies[3], timeSeconds, isRunning
- Body: id, mass, position, velocity

**Consistency & Integrity**:
- 体数固定、各Bodyは一意なIDを持つ
- 入力検証済みの値のみを状態に格納

### Data Contracts & Integration

**API Data Transfer**
- UI入力: `InputPayload`
- 描画入力: `RenderInput`

## Error Handling

### Error Strategy
- 入力不正は即時に検出し、UIへ詳細を返す
- 描画失敗は操作継続可能な形で通知する

### Error Categories and Responses
**User Errors**: 入力欠落・非数値 → フィールド別エラー表示
**System Errors**: Canvas取得失敗 → 描画不可通知
**Business Logic Errors**: 未検証状態での開始 → 実行不可メッセージ

### Monitoring
- クライアント内ログのみ（必要に応じてデバッグ表示）

## Testing Strategy

- Unit Tests: 入力バリデーション、物理ステップ、dtクランプ
- Integration Tests: 開始→停止→再開の状態遷移、描画更新
- E2E/UI Tests: 初期入力、開始/停止/リセット、エラー表示
- Performance/Load: 低スペック端末でのフレーム維持

## Optional Sections (include when relevant)

### Performance & Scalability
- 目標: 60fpsを維持できない場合は更新頻度を落として描画を維持
- dt上限を設定し、背景タブから復帰時の過大更新を防止

## Supporting References (Optional)
- なし
