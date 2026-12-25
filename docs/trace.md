# 案例追蹤

每個 ID 對應具名測試。`tests/unit` 用 Vitest，`tests/e2e` 用 Playwright 對正式建置執行。P0 至 P5 當時只有 Chromium，C 批起每案都在三引擎執行。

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

## v1.1 A 批

測試檔為 `tests/e2e/a.spec.ts`，另標示者除外。文案固定表在 `tests/copy-v1.1.ts`，轉錄自 PDF，不由程式產生。

| ID | 測試名稱或描述 |
| --- | --- |
| T00-A1 | While saves are loading；The opening offers one main action |
| T06-A2 | Looking at the water stone and the old post；After AA／AB／BA／BB the third case |
| T06-A8 | The bell ring answers a saved decision once；`tests/unit/session.test.ts` only a decision of my own |
| T07-A3 | The tally stays folded；The two sketches in the fourth note |
| T08-A4 | AAAAAA／BBBBBB／ABBAAB hears each witness on time；`tests/unit/story.test.ts` 127 個前綴 |
| T09-A5 | All 64 paths imported and read offline（1 至 4）；The end shows the ledger；A name is either carved or asked for again；`story.test.ts` 64 路與缺少史實的反例 |
| T14-A9 | The end asks a question and never risks a chronicle |
| T15-A6 | Two chronicles are compared by what happened |
| T19-A10 | At 360／390 px the way in and the third case fit the first screen |
| T24-A7 | The side case invites, remembers and can be ignored；`story.test.ts` 24 種組合 |
| 文案 | Public wording；`story.test.ts` six speeches, twelve costs and six notes |

交付報告：[review/0.5.0-rc.2/A](review/0.5.0-rc.2/A/README.md)。

## v1.1 B 批

測試檔為 `tests/e2e/b.spec.ts`，單元案例在 `tests/unit/recovery.test.ts` 與 `tests/unit/backup.test.ts`。

| ID | 測試名稱或描述 |
| --- | --- |
| T06-B11 | Importing a longer chronicle is not announced as a decision |
| T10-B1 | A stale clear cannot erase another tab's work；單元 a confirmation covers only what was shown |
| T11-B5 | While a decision is being recorded；A slow way out does not carry me off |
| T11-B6 | A version switch waits for the record to be written |
| T11-B7 | The player sees what happened last, not a revision number |
| T12-B8 | A failed write offers the old record；A clear or an import that fails to store |
| T12-B9 | A slot that cannot be read says so；單元 one unreadable slot |
| T12-B10 | A damaged slot is handed over whole；單元 a damaged record leaves as it is or not at all |
| T13-B2 | 65,536 bytes are offered, 65,537 are refused；單元四種壞檔 |
| T14-B3 | Clearing names its target；Playing again in an empty slot；Playing again over AB／ABBAAB |
| T24-B4 | A finished chronicle with a changed verdict is restored whole |

交付報告：[review/0.5.0-rc.2/B](review/0.5.0-rc.2/B/README.md)。

共用狀態隔離：Playwright 每個測試使用新的瀏覽器環境，IndexedDB 與快取互不相通；離線與更新案例各自啟動獨立連接埠的伺服器。

## v1.1 C 批

測試檔為 `tests/e2e/c.spec.ts`，T17 在 `tests/e2e/p4.spec.ts`。每一案都在 Chromium、Firefox、WebKit 各跑一次。

| ID | 測試名稱或描述 |
| --- | --- |
| T17（F1） | A broken update leaves the old version working，改用 `updateTo` 辨識目標版本，留下五段觀察 |
| T17-C1 | A build that already waits is recognised, and only if it is the wanted one（舊 helper 的反例） |
| T17-C10 | A switch that gets no answer says so and leaves the game as it is |
| T13-C12 | A file chosen while another slot is being written is asked about afterwards |
| T18-C6 | The first download, an altered file and a full copy are told apart |
| T18-C7 | A failed write does not take back offline readiness |
| T18-C8 | An evicted file is admitted, never costs the rest of the copy, and is repaired online |
| T18-C9 | A worker that never answers ends the wait；Without a worker script there is no promise |
| T18-C11 | After site data is gone, the way back is on the first page |
| T19-C1 | At 320 px／doubled text every word, cost and button can be read；九個觸控區 |
| T19-C2 | On a wide screen map and text tell the same case and nothing is covered |
| T19-C3 | Closing a box leads back to what opened it, by mouse as well |
| T19-C4 | By keyboard a wrong file is explained, a right one restored, and the chronicle read |
| T19-C5 | Words stand out from their ground, and traces stay when motion is reduced |

交付報告：[review/0.5.0-rc.2/C](review/0.5.0-rc.2/C/README.md)。

## v1.1 D 批

測試檔為 `tests/e2e/d.spec.ts`，另標示者除外。

| ID | 測試名稱或描述 |
| --- | --- |
| T17-D5 | The offer of a new version moves nothing the player is about to press（360、1440 px） |
| T18-D6 | `tests/unit/host.test.ts` The test host stops at once, even while a connection nobody used is open（測試工具） |
| T20-D1 | With the recommended headers the game plays, saves and returns offline（根目錄、子路徑） |
| T20-D2 | Another site cannot put the game in a frame |
| T20-D3 | `tests/unit/host.test.ts` A host is judged by what it really sends（2 種正確、12 種錯誤） |
| T22-D0 | The archived builds are the ones on the manifest |
| T22-D1 | RC.1 to this build and back keeps AB／AAAAAA 與 ABA／ABBAAB 加完整舊案，不論最後由哪一版寫入 |
| T22-D2 | An RC.1 player is safe from a broken candidate and from an old tab |
| T22-D3 | Published step by step, … never serves a mixed game（升版、回復） |
| T22-D4 | Closing the door to newcomers leaves players their game and their backup |
| T23-D1 | `tests/unit/release.test.ts` Closed testing and public release are two different answers |
| T23-D2 | `tests/unit/release.test.ts` The pipeline can read, build and test, and nothing else |

交付報告：[review/0.5.0-rc.2/D](review/0.5.0-rc.2/D/README.md)。
