# 案例追蹤

每個 ID 對應具名測試。`tests/unit` 用 Vitest，`tests/e2e` 用 Playwright Chromium 對正式建置執行。

| 階段 | ID | 測試檔 | 測試名稱或描述 |
| --- | --- | --- | --- |
| P0 | T00 | `tests/e2e/p0.spec.ts` | Enter without credentials |
| P0 | 固定表 | `tests/unit/oracle.test.ts` | oracle.csv holds 64 unique six-letter paths |
| P1 | T01 | `tests/unit/domain.test.ts` | Resolve the sixth decision；Explain why an ending was reached |
| P1 | T02 | `tests/unit/domain.test.ts` | Replay the whole oracle（64 條結局、127 個前綴） |
| P1 | T03 | `tests/unit/domain.test.ts` | Reject an illegal move as a whole |
| P1 | T04 | `tests/unit/domain.test.ts` | Close the chronicle after six decisions |
| P1 | T05 | `tests/unit/domain.test.ts` | Enter A then B on an empty chronicle |
| P2 | 內容 | `tests/unit/content.test.ts` | 12 痕跡、8 回音、4 回顧、4 結局、字數、無命運斷言 |
| P2 | T06 | `tests/e2e/p2.spec.ts` | Trace a nest back to the first decision |
| P2 | T07 | `tests/e2e/p2.spec.ts` | Previewing changes nothing until I confirm |
| P2 | T08 | `tests/e2e/p2.spec.ts` | AAAAAA／BBBBBB echoes only its own past |
| P2 | T09 | `tests/e2e/p2.spec.ts` | ABAABA、BAABAA、AABAAB、AAAAAA，另加同分案例 BABBAA |
| P2 | T24 | `tests/unit/inquiry.test.ts`、`tests/e2e/p2.spec.ts` | The missing timber；An amended record does not rewrite the river |
| P3 | T10 | `tests/unit/session.test.ts`、`tests/e2e/p3.spec.ts` | A stale tab cannot replace a newer decision；Two tabs confirming at the same moment |
| P3 | T11 | `tests/unit/session.test.ts`、`tests/e2e/p3.spec.ts` | Progress survives a reopen, a double click counts once and slots stay apart |
| P3 | T12 | `tests/unit/session.test.ts`、`tests/e2e/p3.spec.ts` | A failed write (abort／quota)；A corrupt record；Unreadable storage |
| P3 | T13 | `tests/unit/backup.test.ts`、`tests/e2e/p3.spec.ts` | Import accepts only a well-formed backup；Rejected files leave the slot as it was |
| P3 | T14 | `tests/unit/backup.test.ts`、`tests/e2e/p3.spec.ts` | Export；Restore into the other slot；Replaying in a full slot asks |
| P3 | T15 | `tests/unit/domain.test.ts`、`tests/e2e/p3.spec.ts` | Compare two chronicles；Compare the first difference |
| P3 | T24 | `tests/unit/session.test.ts`、`tests/e2e/p3.spec.ts` | side-case revisions；The amended record survives a reopen and a restore |
| P4 | T16 | `tests/e2e/p4.spec.ts` | Return offline after a long break |
| P4 | T17 | `tests/e2e/p4.spec.ts` | A broken update leaves the old version working |
| P4 | T18 | `tests/e2e/p4.spec.ts` | Readiness is not promised；A failed first download；Without service workers |
| P4 | T19 | `tests/e2e/p4.spec.ts` | keyboard alone；focus survives；360 px and 44 px；Reduced motion |
| P4 | T20 | `tests/e2e/p4.spec.ts` | The game talks only to its own origin and asks for nothing |
| P5 | T21 | `tests/e2e/p5.spec.ts` | Preserve the whole journey |
| P5 | T22 | `tests/e2e/p5.spec.ts` | Upgrade from the previous build and roll back |
| P5 | T23 | `tests/unit/assets.test.ts`、`tests/e2e/p5.spec.ts` | The asset register must account for everything that ships |

共用狀態隔離：Playwright 每個測試使用新的瀏覽器環境，IndexedDB 與快取互不相通；離線與更新案例各自啟動獨立連接埠的伺服器。
