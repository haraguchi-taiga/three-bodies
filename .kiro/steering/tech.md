# Technology Stack

## Architecture

- ブラウザ内で完結するクライアントアプリ
- UI / 制御 / 物理 / 描画 / 状態 / 検証のレイヤ分離

## Core Technologies

- **Language**: JavaScript (ES Modules)
- **Framework**: なし（フレームワーク非依存）
- **Runtime**: Browser + Node.js 18+（テスト）

## Key Libraries

- Node.js `node:test`（ユニット/統合テスト）

## Development Standards

### Type Safety
- TypeScriptは未採用。引数検証・入力バリデーションを重視。

### Code Quality
- 小さな純関数と責務分離を優先。
- ESMの明示的なimport/exportを維持。

### Testing
- `node --test` を標準とする。
- 単体テストでロジック、統合テストで主要フローを確認。

## Development Environment

### Required Tools
- Node.js 18+
- npm

### Common Commands
```bash
# Test: npm test
```

## Key Technical Decisions

- 静的ホスティング前提のため、サーバー依存機能を持たない。
- 描画はCanvas 2D APIを利用。
- 数値計算は固定dtでの積分を前提とする。

---
_Document standards and patterns, not every dependency_

Updated: 2026-02-02
