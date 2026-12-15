# 居家水分監測（課堂作業原型）

[English version](#home-fluid-monitoring-class-project-prototype)

給血液透析病人在家使用的水分監測網頁原型。病人輸入兩種非侵入式量測的結果（ReDS 背心的肺水 %LW、MoistureMeter 的皮膚水分），加上體重、血壓和喘的程度，系統依文獻訂的規則計分，給出綠、黃、紅燈號，並畫出水分變化趨勢。

**線上瀏覽：** https://tommy880422.github.io/dialysis-fluid-monitor/

> 這是課堂作業原型，判讀規則僅供示範，不能取代醫療判斷。網頁內是示範資料；自己輸入的資料只存在你的瀏覽器裡。

## 啟動 ngrok 線上預覽

在 Codex 或 Claude Code 開啟小組的 Git 專案，並使用有小組 GitHub 儲存庫寫入權限的帳號。在對話框貼上這段提示詞。

> 請從 GitHub 的 `main` 分支啟動本儲存庫的 **Classroom preview** GitHub Actions 工作流程。等到執行記錄出現 **Preview ready**，確認 ngrok 連結能開啟，再把網址和預計結束時間給我。

[開啟居家水分監測預覽](https://dialysis-monitor-demo.ngrok.app)。連結只在工作流程執行期間有效，包含啟動時間最多 60 分鐘。任何取得連結的人都可開啟，請只使用虛構資料。

**停止預覽時，在同一個對話框貼上這段提示詞。**

> 請取消本儲存庫中正在執行的 **Classroom preview** GitHub Actions 工作流程，停止本組的 ngrok 預覽。確認執行已結束，而且公開網址已無法開啟應用程式。如果有其他預覽正在排隊，請告訴我。如果目前沒有預覽在執行，請告訴我已停止。

## UI-Flow

下方流程圖依照小組的[網頁原型](index.html)繪製。

```mermaid
flowchart TD
    Home["首頁：開始今天的量測"] --> Prep{"洗澡、運動、發熱或流汗？"}
    Prep -->|是| Rest["休息倒數"]
    Prep -->|否| Type["選擇在家或透析後量測"]
    Rest --> Type
    Type --> Vitals["輸入體重、血壓和心跳"]
    Vitals --> Skin["輸入三次皮膚水分讀數"]
    Skin --> Variation{"三次讀數差異過大？"}
    Variation -->|是：重新量測| Skin
    Variation -->|否| ReDS{"適用 ReDS？"}
    ReDS -->|是| Lung["輸入 ReDS 肺水讀數"]
    ReDS -->|否：略過| Rating["選擇喘的程度"]
    Lung --> Rating
    Rating -->|完成| Result["儲存量測，顯示燈號與計分明細"]
    Result --> Trends["看趨勢"]
    Result --> History["回到紀錄"]
    History -->|選擇一筆量測| Result
    Home -.->|看量測教學動畫| Guide["量測教學：皮膚水分與 ReDS 動畫"]
    Skin -.->|怎麼量？| SkinHow["皮膚水分動畫"]
    Lung -.->|怎麼量？| LungHow["ReDS 動畫"]
```

1. 在首頁按**開始今天的量測**。依序完成量測前檢查、選擇量測類型（在家或透析後）、輸入體重、血壓和心跳、三次皮膚水分讀數、ReDS 肺水讀數，以及選擇喘的程度。
2. 若量測前回答有發熱或流汗等情況，畫面會顯示休息倒數。三次皮膚水分讀數差異過大時，畫面會提示重新量測。若設定顯示不適用 ReDS，該步會略過讀數輸入。
3. 按**完成**後，原型會儲存這筆量測並顯示燈號與計分明細。可按**看趨勢**瀏覽圖表，或從**紀錄**選擇一筆量測再次查看結果。
4. 首頁的**看量測教學動畫**開啟皮膚水分與 ReDS 的教學動畫。量測精靈的皮膚水分與 ReDS 步驟也有**怎麼量？**，展開後播放該步驟的動畫，不影響輸入（虛線箭頭）。同一組動畫也有不需要伺服器的獨立頁 `src/public/tutorial.html`，可在 GitHub Pages 開啟：<https://tommy880422.github.io/dialysis-fluid-monitor/src/public/tutorial.html>。

### 原型介面畫面

這些截圖來自小組的實際網頁，使用示範資料及虛構讀數。對照流程圖，可以看到每個步驟在畫面上如何呈現。

| 首頁：開始量測 | 量測：輸入讀數並查看回饋 |
| --- | --- |
| <img src="docs/screenshots/home.png" width="300" alt="首頁顯示上次量測狀態及開始今天的量測按鈕"> | <img src="docs/screenshots/measurement.png" width="300" alt="量測第五步顯示三次皮膚水分讀數、平均值及讀數穩定的回饋"> |

| 判讀結果：燈號與計分明細 | 趨勢：比較歷次讀數 |
| --- | --- |
| <img src="docs/screenshots/result.png" width="300" alt="虛構量測的判讀結果顯示綠燈、分數及計分明細"> | <img src="docs/screenshots/trends.png" width="300" alt="趨勢頁顯示肺水折線圖及肺水、皮膚水分和體重切換選項"> |

## 檢查或發布修改

1. 在 Codex 開啟本機的小組 Git 專案資料夾，確認目前分支有 [PR 技能檔案](.agents/skills/dialysis-monitor-pr/SKILL.md)。用瀏覽器開啟 `index.html`，以虛構讀數測試受這次修改影響的流程。
2. 如果只想先看哪些修改會發布，或確認有沒有推送限制，在 Codex 對話框輸入 `$dialysis-monitor-pr check`。
3. 準備好發布時，確認目前分支是 `main`，並在 Codex 對話框輸入 `$dialysis-monitor-pr`。你需要有小組 GitHub 儲存庫的寫入權限。Codex 會視需要建立提交，直接推送到 GitHub 的 `main`，並回報結果。

## 功能

- **首頁**：燈號、距離上次透析天數、長間隔提醒、個人基準建立進度
- **量測精靈**（7 步）：量測前檢查（熱或流汗時倒數 15 分鐘）、體重、血壓心跳、皮膚水分連量 3 次（自動算 CV，> 10% 要求重量）、ReDS 肺水、喘的程度
- **結果頁**：燈號、建議、逐條計分明細
- **趨勢頁**：肺水、皮膚水分、體重的折線圖，標出透析日與個人基準範圍
- **紀錄頁**、**判讀標準頁**（每條規則附 PubMed 連結與證據強度）
- **設定頁**：病人自填區、醫護設定區（示範密碼 1234）、個人基準（自動計算）

## 判讀規則摘要

| 條件 | 分數 |
|---|---|
| 肺水 %LW ≥ 35%（安全底線） | +2 |
| 肺水 %LW 26.5–34.9% | +1 |
| 肺水比個人基準高 ≥ 個人門檻（4 點或 2 倍個人波動，取較大者） | +1 |
| 比目標體重多 ≥ 4 kg（安全底線）／3–4 kg | +2／+1 |
| 皮膚水分比基準高 ≥ 20%（需有其他指標同時有分） | +1 |
| 喘的程度 4–6 分（或比醫護設定的平常分數多 ≥ 2 分） | +2 |
| 喘的程度 ≥ 7 分 | 直接紅燈 |

綠燈 0–1 分、黃燈 2–3 分、紅燈 ≥ 4 分。前 6 次透析後量測為校正期，只用安全底線判讀。

<a name="references"></a>

## 主要參考文獻

- Caughey MC, et al. *BMC Nephrol.* 2025;26:373. doi:10.1186/s12882-025-04306-w
- Chen Y, et al. *Blood Purif.* 2025;54(8):483-496. PMID 40532691
- Amir O, et al. *Int J Cardiol.* 2016;221:841-6. PMID 27434357
- Uriel N, et al. *J Am Heart Assoc.* 2018;7:e009175. PMID 30571493
- Alvarez-Garcia J, et al. *JACC Heart Fail.* 2024;12(4):695-706. PMID 38430084
- Kalantar-Zadeh K, et al. *Circulation.* 2009;119(5):671-9. PMID 19171851
- Hecking M, et al. *Am J Nephrol.* 2013;38(1):78-90. PMID 23838386
- Fujioka H, et al. *J Cardiovasc Dev Dis.* 2022;9(2):57. PMID 35200710
- Hori M, et al. *Int Heart J.* 2022;63(1):73-76. PMID 35095079
- Izumida T, et al. *Int Heart J.* 2023;64(5):865-869. PMID 37778989
- Imamura T, et al. *J Clin Med.* 2023;12(13):4415. PMID 37445449
- Mayrovitz HN, et al. *Clin Physiol Funct Imaging.* 2020;40(2):76-82. PMID 31677329
- Mayrovitz HN. *Clin Physiol Funct Imaging.* 2025;45(1):e12916. PMID 39550685

數字取自文獻摘要。多數門檻來自心衰竭研究，用在透析病人的證據有限；個人化規則（校正期、2 倍標準差）屬於作業假設，需要實際資料驗證。

## Home Fluid Monitoring (Class Project Prototype)

This prototype helps people on hemodialysis track fluid status at home. Users enter two noninvasive measurements (lung fluid percentage, or %LW, from a ReDS vest and skin moisture from a MoistureMeter), along with their weight, blood pressure, and shortness-of-breath rating. The prototype applies scoring rules drawn from the literature, displays a green, yellow, or red status, and charts changes over time.

[Open the demo](https://tommy880422.github.io/dialysis-fluid-monitor/)

> This class project demonstrates a set of scoring rules and cannot replace clinical judgment. The demo includes sample data. Any data you enter stays in your browser.

### Start the live ngrok preview

Open the group repository in Codex or Claude Code and use a GitHub account with write access to the repository. Paste this prompt into the agent chat.

> Start this repository’s **Classroom preview** GitHub Actions workflow from `main`. Wait until the run reports **Preview ready**, verify that the public ngrok link opens, and give me the link and when it will close.

[Open the Dialysis Monitor preview](https://dialysis-monitor-demo.ngrok.app). The link works while the workflow is running, for up to 60 minutes including setup. Anyone with the link can open it. Use fictional data only.

**To stop the preview, paste this prompt into the same agent chat.**

> Stop this group’s ngrok preview by cancelling the active **Classroom preview** GitHub Actions run in this repository. Verify that the run has ended and the public preview URL no longer serves the app. If another preview run is queued, let me know. If no preview is running, tell me it’s already stopped.

### UI-Flow (English)

This flowchart follows the group's [web prototype](index.html).

```mermaid
flowchart TD
    Home["Home: Start today's measurement"] --> Prep{"Recently bathed, exercised, felt hot, or sweated?"}
    Prep -->|Yes| Rest["Rest timer"]
    Prep -->|No| Type["Choose at-home or post-dialysis measurement"]
    Rest --> Type
    Type --> Vitals["Enter weight, blood pressure, and pulse"]
    Vitals --> Skin["Enter three skin moisture readings"]
    Skin --> Variation{"Do the readings vary too much?"}
    Variation -->|Yes: repeat measurement| Skin
    Variation -->|No| ReDS{"Is ReDS available for this profile?"}
    ReDS -->|Yes| Lung["Enter the ReDS lung fluid reading"]
    ReDS -->|No: skip| Rating["Select a shortness-of-breath rating"]
    Lung --> Rating
    Rating -->|Finish| Result["Save the measurement and show status and scoring details"]
    Result --> Trends["View trends"]
    Result --> History["Return to history"]
    History -->|Select a measurement| Result
    Home -.->|Watch measurement tutorials| Guide["Tutorials: skin moisture and ReDS animations"]
    Skin -.->|How to measure?| SkinHow["Skin moisture animation"]
    Lung -.->|How to measure?| LungHow["ReDS animation"]
```

1. On **Home**, select **Start today's measurement**. Follow the pre-measurement check, select the measurement type (at home or after dialysis), enter weight, blood pressure and pulse, three skin moisture readings, and the ReDS lung fluid reading, then select a shortness-of-breath rating.
2. A rest timer appears when the user answers yes to the pre-measurement check. The wizard asks for new skin moisture readings if the three entries vary too much. If the settings indicate ReDS is unavailable for this profile, the wizard skips that input.
3. Select **Finish** to save the measurement and see its status and scoring details. Open **Trends** to see the charts or select a measurement in **History** to reopen its result.
4. On **Home**, **Watch measurement tutorials** opens the skin moisture and ReDS animations. The skin moisture and ReDS steps of the wizard also offer **How to measure?**, which expands that step's animation without affecting the inputs (dashed arrows). The same animations are also on a standalone page that needs no server, `src/public/tutorial.html`, which opens on GitHub Pages: <https://tommy880422.github.io/dialysis-fluid-monitor/src/public/tutorial.html>.

#### Prototype screens

These screenshots show the group's actual interface with built-in demo data and fictional readings. Compare each screen with its step in the flowchart.

| Home: start a measurement | Measurement: enter readings and see feedback |
| --- | --- |
| <img src="docs/screenshots/home.png" width="300" alt="Home shows the previous measurement status and the button to start today's measurement"> | <img src="docs/screenshots/measurement.png" width="300" alt="Measurement step five shows three skin moisture readings, their average, and feedback that the readings are stable"> |

| Results: status and score breakdown | Trends: compare past readings |
| --- | --- |
| <img src="docs/screenshots/result.png" width="300" alt="Fictional measurement result with a green status, a score, and its breakdown"> | <img src="docs/screenshots/trends.png" width="300" alt="Trends screen with a lung fluid line chart and tabs for lung fluid, skin moisture, and weight"> |

### Check or publish your changes

1. In Codex, open your local copy of the group's Git repository. Check that your branch has the [PR skill file](.agents/skills/dialysis-monitor-pr/SKILL.md). Open `index.html` in a browser and try the affected workflow with fictional readings.
2. To preview what would be published or check for publishing restrictions, type `$dialysis-monitor-pr check` in Codex chat.
3. When ready to publish, make sure your local branch is `main` and type `$dialysis-monitor-pr` in Codex chat. You need write access to the group's GitHub repository. Codex will commit the intended changes if needed, push them directly to GitHub's `main`, and report the result.

### Features

- **Home** shows the current status, days since the last dialysis session, a reminder when the gap between sessions is long, and progress toward establishing a personal baseline.
- **Measurement wizard** guides users through seven steps, including a pre-measurement check with a 15-minute countdown if they are hot or sweating, weight, blood pressure and pulse, three skin moisture readings, a ReDS lung fluid reading, and a shortness-of-breath rating. It calculates the coefficient of variation (CV), a measure of how much the skin moisture readings vary, and prompts users to repeat them if the CV exceeds 10%.
- **Results** shows the status, suggestions, and the points assigned by each rule.
- **Trends** charts lung fluid, skin moisture, and weight, with dialysis days and personal baseline ranges marked.
- **History and scoring criteria** show past records and the rules, with PubMed links and an evidence rating for each rule.
- **Settings** includes patient-entered information, clinician settings (demo password `1234`), and an automatically calculated personal baseline.

### Scoring summary

| Condition | Points |
|---|---|
| Lung fluid (%LW) ≥ 35% (safety threshold) | +2 |
| Lung fluid (%LW) 26.5–34.9% | +1 |
| Lung fluid exceeds the personal baseline by at least the individual threshold (4 percentage points or twice the personal standard deviation, whichever is higher) | +1 |
| Weight is ≥ 4 kg above target (safety threshold) or 3–4 kg above target | +2 or +1, respectively |
| Skin moisture is ≥ 20% above baseline and at least one other indicator scores points | +1 |
| Shortness-of-breath rating is 4–6 or at least 2 points above the usual rating set by a clinician | +2 |
| Shortness-of-breath rating is ≥ 7 | Red status immediately |

Green corresponds to 0–1 points, yellow to 2–3 points, and red to 4 or more points. During calibration, the prototype uses only the safety thresholds for the first six post-dialysis measurements.

### References and limitations

Both versions use the same [reference list](#references). The numeric values come from published abstracts. Most thresholds come from heart failure studies, and evidence for their use in people on dialysis is limited. The personalized rules, including the calibration period and the use of twice the standard deviation, are class project assumptions that need validation with real data.
