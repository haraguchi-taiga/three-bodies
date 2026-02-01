# Project Structure

## Organization Philosophy

- レイヤ分離（UI / Controller / Physics / Render / State / Validation）を基本とする。
- 依存方向はUI→制御→物理/描画/状態へ流す。

## Directory Patterns

### Application Bootstrap
**Location**: `/src/app/`  
**Purpose**: 起動・初期化とコンポーネントの配線  
**Example**: `bootstrap.js`

### State Management
**Location**: `/src/state/`  
**Purpose**: シミュレーション状態の保持と取得  
**Example**: `simulationState.js`

### Control Layer
**Location**: `/src/controller/`  
**Purpose**: 実行制御・時間管理・ループ制御  
**Example**: `simulationController.js`

### Physics
**Location**: `/src/physics/`  
**Purpose**: 物理計算と数値積分  
**Example**: `gravity.js`, `engine.js`

### Rendering
**Location**: `/src/render/`  
**Purpose**: Canvas描画の責務  
**Example**: `renderer.js`

### UI
**Location**: `/src/ui/`  
**Purpose**: 入力モデルと操作配線（表示ロジック）  
**Example**: `controlPanel.js`

### Validation
**Location**: `/src/validation/`  
**Purpose**: 入力検証とエラー構造化  
**Example**: `inputValidator.js`

### Tests
**Location**: `/tests/`  
**Purpose**: 単体・統合テスト  
**Example**: `*.test.js`

## Naming Conventions

- **Files**: lowerCamelCase.js
- **Functions**: camelCase
- **Constants**: UPPER_SNAKE_CASE

## Import Organization

```javascript
import { createSimulationController } from '../controller/simulationController.js';
```

**Path Aliases**:
- なし（相対パスを基本）

## Code Organization Principles

- 1ファイル1責務を基本とし、循環参照を避ける。
- UIは入力/表示の薄い層とし、ロジックは専用レイヤに置く。

---
_Document patterns, not file trees. New files following patterns shouldn't require updates_

Updated: 2026-02-02
